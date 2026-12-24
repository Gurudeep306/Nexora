import type { Page } from '../../../types'

/* Recursion, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 1–4. */

/* ───────────────────────── 1. The call stack ───────────────────────── */

export const callStack: Page = {
  id: 'call-stack',
  title: 'The call stack',
  summary: 'A function that calls itself: every call gets its own frame, and the frames pile up until one can answer.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'You ask a friend in the queue ahead how many people stand in front. They ask the person ahead of them, and so on. The front person says “zero”, and the answers come back, each one adding 1. That is recursion.',
    },
    {
      t: 'why',
      title: 'Why recursion exists',
      problem: 'You are in a long queue and want to know how many people stand in front. You can see only the person before you.',
      first: 'Leave your place and walk along the queue, counting.',
      hurts: 'You may not be able to. Many problems look like this: a folder inside a folder inside a folder. You do not know how deep it goes, so you cannot write one loop for each level.',
      idea: 'Ask the person in front **the same question**. Their answer plus 1 is yours. The one at the very front knows the answer without asking.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recursion', md: 'A function that calls itself on a smaller version of the same problem.' },
        { term: 'Call', md: 'Asking a function to do its work.' },
        { term: 'Return', md: 'Handing the answer back to the one who asked.' },
        { term: 'Base case', md: 'The question that can be answered without asking anyone.' },
        { term: 'Call stack', md: 'The pile of all calls that are still waiting for an answer.' },
        { term: 'Frame', md: 'One item in the pile: the variables of one waiting call.' },
      ],
    },
    { t: 'viz', algo: 'rec-queue', caption: 'The question travels forward, the answers travel back.' },
    {
      t: 'think',
      items: [
        { ask: 'I can’t see the whole queue. What can I see?', md: 'Only the one in front of me. So ask what I could do **if that person knew the answer**.' },
        { ask: 'What would I do with it?', md: 'Add 1. That is my whole work. The hard part has moved to somebody with a shorter queue.' },
        { ask: 'And how does that person know?', md: 'In the same way. The question is the same, only smaller. So one function is enough for everybody.' },
        { ask: 'Does it ever stop?', md: 'The first person in the queue has nobody in front, and says 0 without asking.' },
        { ask: 'What happens to those who asked?', md: 'They wait, each with an own small note. The last who asked gets the first answer. This pile is the **call stack**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-fact-stack',
      caption: 'Each call waits on the stack until the call above it returns.',
      ask: [{ at: 'call', nth: 2, q: 'rec-q-ask-fact-depth' }],
    },
    {
      t: 'md',
      md: 'A **recursive** function calls itself on a smaller input. Every call gets a **stack frame** holding its own parameters, local variables and the place to resume. A call that must wait for another keeps its frame on the **call stack**. The newest call finishes first: last in, first out. When the base case answers, the frames return one by one, each finishing its own work.',
    },
    {
      t: 'idea',
      md: '**Every call has its own frame; the last call made is the first to finish.**',
      points: ['Code before the recursive call runs on the way down', 'Code after it runs on the way back up, in reverse', 'Stack depth = the longest chain of waiting calls'],
    },
    {
      t: 'steps',
      title: 'By hand: fact(4) = 4 × 3 × 2 × 1',
      items: [
        { title: 'Going down', md: 'fact(4) needs fact(3), which needs fact(2), which needs fact(1). Nobody has multiplied anything yet.' },
        { title: 'The bottom', md: 'fact(1) is the base case. It answers 1 at once.' },
        { title: 'Coming up', md: 'fact(2) wakes up: 2 × 1 = 2. Then fact(3): 3 × 2 = 6.' },
        { title: 'The first call is the last to finish', md: 'fact(4): 4 × 6 = 24. Four frames were open at the deepest point.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-up-down',
      caption: 'One print before the call, one after it.',
      ask: [{ at: 'down', nth: 2, q: 'rec-q-ask-up-down' }],
    },
    {
      t: 'code',
      title: 'Factorial, and printing on the way down and up',
      code: {
        cpp: `long long fact(int n) {
    if (n <= 1) return 1;          // base case: answers at once
    return n * fact(n - 1);        // waits for the smaller call
}

void downUp(int n) {
    if (n == 0) return;
    cout << n << ' ';              // on the way down
    downUp(n - 1);
    cout << n << ' ';              // on the way back up
}`,
        java: `static long fact(int n) {
    if (n <= 1) return 1;          // base case: answers at once
    return n * fact(n - 1);        // waits for the smaller call
}

static void downUp(int n) {
    if (n == 0) return;
    System.out.print(n + " ");     // on the way down
    downUp(n - 1);
    System.out.print(n + " ");     // on the way back up
}`,
        python: `def fact(n):
    if n <= 1:
        return 1                   # base case: answers at once
    return n * fact(n - 1)         # waits for the smaller call


def down_up(n):
    if n == 0:
        return
    print(n, end=' ')              # on the way down
    down_up(n - 1)
    print(n, end=' ')              # on the way back up`,
        js: `function fact(n) {
  if (n <= 1) return 1;            // base case: answers at once
  return n * fact(n - 1);          // waits for the smaller call
}

function downUp(n, out = []) {
  if (n === 0) return out;
  out.push(n);                     // on the way down
  downUp(n - 1, out);
  out.push(n);                     // on the way back up
  return out;
}`,
        c: `long long fact(int n) {
    if (n <= 1) return 1;          /* base case: answers at once */
    return n * fact(n - 1);        /* waits for the smaller call */
}

void down_up(int n) {
    if (n == 0) return;
    printf("%d ", n);              /* on the way down */
    down_up(n - 1);
    printf("%d ", n);              /* on the way back up */
}`,
      },
    },
    {
      t: 'complexity',
      title: 'What recursion costs',
      rows: [
        { op: 'Time', time: 'calls × work per call', note: 'fact: n calls, O(1) each' },
        { op: 'Stack space', time: 'O(deepest chain)', note: 'fact: n frames' },
        { op: 'Default stack limit', time: '≈ 1–8 MB', note: 'Python: about 1000 calls' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Follow the pile',
          ask: '`f(n)`: if n = 0 return 0, else return n + f(n − 1). What is f(4), and how many frames are open at most?',
          work: ['4 + 3 + 2 + 1 + 0 = 10.', 'f(4), f(3), f(2), f(1), f(0) are open together.'],
          answer: '10, with 5 frames',
        },
        {
          title: 'Before or after',
          ask: '`g(n)`: if n = 0 stop; g(n − 1); print n. What does g(3) print?',
          work: ['g(3) first calls g(2), which calls g(1).', 'Printing happens on the way back.'],
          answer: '1 2 3',
        },
        {
          title: 'Folder size',
          ask: 'A folder has files of 5 and 3 MB, and a folder with one file of 4 MB. How does size() find the total?',
          work: ['Own files: 8.', 'Ask size() of the inner folder: 4.'],
          answer: '12 MB',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Folders on a computer', md: 'The size of a folder is its files plus the size of each folder inside it.' },
        { place: 'Comments with replies', md: 'A reply can have replies. Drawing one comment means drawing its replies in the same way.' },
        { place: 'Russian dolls', md: 'Open a doll and you find a smaller doll. The one that does not open is the base case.' },
        { place: 'When not to use it', md: 'For a plain walk through a list a loop is simpler and needs no pile.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-cs-order', 'rec-q-cs-depth', 'rec-q-cs-overflow', 'rec-q-cs-frame', 'rec-q-cs-print'] },
    {
      t: 'deeper',
      title: 'What a frame really is',
      blocks: [
        {
          t: 'md',
          md: 'When a function is called, the machine pushes a block of memory onto the stack: the arguments, room for the local variables, and the **return address**, the instruction in the caller to continue from. A `return` pops that block and jumps back. Recursion needs nothing special: a call to yourself is pushed like any other call, so each active call has its own copy of `n`.',
        },
        {
          t: 'md',
          md: 'The stack is small and fixed when the program starts: often 8 MB on Linux, 1 MB for a Windows thread, and Python stops at about 1000 frames to protect itself. A frame takes tens to hundreds of bytes, so tens of thousands of nested calls can be fine in C++ and fatal in Python. When the input decides the depth (a list nested a million times), lesson 8 shows how to replace the call stack with your own.',
        },
        {
          t: 'md',
          md: '**Mutual recursion.** Two functions can call each other: `isEven(n) = n == 0 || isOdd(n − 1)`, `isOdd(n) = n != 0 && isEven(n − 1)`. The stack does not care which function a frame belongs to; the same rules apply. Recursive-descent parsers are built this way, one function per grammar rule.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 2. Base case and trust ───────────────────────── */

export const baseCase: Page = {
  id: 'base-case',
  title: 'Base case and trust',
  summary: 'Write the smallest case directly, assume the smaller call is right, and let induction prove the rest.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Do not trace every call in your head. Write two things: the answer for the smallest input, and how to build a bigger answer from a slightly smaller one. Then trust it, the way a proof by induction does.',
    },
    {
      t: 'why',
      problem: 'You write your first recursive function and try to follow it in your head. At the fifth call you are lost.',
      first: 'Trace every call until it makes sense.',
      hurts: 'A small problem already makes dozens of calls. Moving 20 disks of the Hanoi tower makes over 10 lakh moves. Nobody can follow that.',
      idea: `Don't follow, **trust**. Check two things only: the smallest case is right, and each bigger case is right *if* the smaller one is. Like dominoes, the rest falls by itself.`,
    },
    {
      t: 'terms',
      items: [
        { term: 'Base case', md: 'The smallest input, answered directly.' },
        { term: 'Step', md: 'How to get the answer from the answer of a smaller input.' },
        { term: 'Progress', md: 'Every call must be closer to the base case than the one before.' },
        { term: 'Induction', md: 'The proof with the dominoes: the first one falls, and each one knocks over the next.' },
      ],
    },
    { t: 'viz', algo: 'rec-dominoes', caption: 'Set the gap to 4 and see what one broken step does.' },
    {
      t: 'think',
      items: [
        { ask: 'Why do I get lost when I trace?', md: 'Because I try to see all calls at once. Nobody can do that, and nobody has to.' },
        { ask: 'What would be enough to be sure?', md: 'That the smallest case is right. And that a case is right **whenever the smaller one is**. Dominoes need no more.' },
        { ask: 'How do I use that while writing?', md: 'Say in one sentence what the function returns. Then use the inner call as if that sentence were already true.' },
        { ask: 'What can still go wrong?', md: 'The calls might not get smaller, or jump over the base case. So check that each call comes closer to it.' },
        { ask: 'The recipe?', md: 'Sentence, base case, step, progress. This is the **leap of faith**, and it rests on a real proof: induction.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-sum-trust',
      caption: 'sum(i) = a[i] + sum(i + 1). Only the empty suffix is answered directly.',
      ask: [{ at: 'base', nth: 1, q: 'rec-q-ask-sum-trust' }],
    },
    {
      t: 'md',
      md: 'Every recursive function needs three things. A **base case** answered without recursion, such as the empty array having sum 0. A **step** that turns the problem into a smaller one of the same kind. And **progress**: every chain of calls must reach the base case. If the step is right whenever the smaller call is right, and the base case is right, then every call is right. That is induction.',
    },
    {
      t: 'idea',
      md: '**Base case + a step that trusts the smaller call + guaranteed progress.**',
      points: ['Define what the function returns in words first', 'Check the smallest inputs: 0, 1, empty', 'Make sure every argument shrinks toward the base'],
    },
    {
      t: 'steps',
      title: 'By hand: the sum of 5, 2, 9',
      items: [
        { title: 'Say what it returns', md: '"sum(i) is the sum from place i to the end."' },
        { title: 'Base case', md: 'sum(3): nothing is left, so 0.' },
        { title: 'Step', md: 'sum(i) = the element at i, plus sum(i + 1). Trust that sum(i + 1) is right.' },
        { title: 'Check it once', md: 'sum(2) = 9 + 0 = 9. sum(1) = 2 + 9 = 11. sum(0) = 5 + 11 = 16.' },
        { title: 'Check the progress', md: 'i grows by 1 each time, so it must reach 3. It cannot run for ever.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-hanoi',
      caption: 'Move n − 1 disks away, move the largest, move them back. Trust does all the planning.',
      ask: [{ at: 'move', nth: 1, q: 'rec-q-ask-hanoi' }],
    },
    {
      t: 'code',
      title: 'Sum of an array, and the Tower of Hanoi',
      code: {
        cpp: `long long sum(const vector<long long>& a, int i) {
    if (i == (int)a.size()) return 0;      // base: nothing left
    return a[i] + sum(a, i + 1);           // trust the rest
}

void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;                    // base: no disks
    hanoi(n - 1, from, to, via);           // clear the way
    cout << from << ' ' << to << '\\n';     // move the largest
    hanoi(n - 1, via, from, to);           // bring them back on top
}`,
        java: `static long sum(long[] a, int i) {
    if (i == a.length) return 0;           // base: nothing left
    return a[i] + sum(a, i + 1);           // trust the rest
}

static void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;                    // base: no disks
    hanoi(n - 1, from, to, via);           // clear the way
    System.out.println(from + " " + to);   // move the largest
    hanoi(n - 1, via, from, to);           // bring them back on top
}`,
        python: `def total(a, i=0):
    if i == len(a):
        return 0                           # base: nothing left
    return a[i] + total(a, i + 1)          # trust the rest


def hanoi(n, src, via, dst):
    if n == 0:
        return                             # base: no disks
    hanoi(n - 1, src, dst, via)            # clear the way
    print(src, dst)                        # move the largest
    hanoi(n - 1, via, src, dst)            # bring them back on top`,
        js: `function sum(a, i = 0) {
  if (i === a.length) return 0;            // base: nothing left
  return a[i] + sum(a, i + 1);             // trust the rest
}

function hanoi(n, from, via, to, out = []) {
  if (n === 0) return out;                 // base: no disks
  hanoi(n - 1, from, to, via, out);        // clear the way
  out.push(from + ' ' + to);               // move the largest
  hanoi(n - 1, via, from, to, out);        // bring them back on top
  return out;
}`,
        c: `long long sum(const long long *a, int n, int i) {
    if (i == n) return 0;                  /* base: nothing left */
    return a[i] + sum(a, n, i + 1);        /* trust the rest */
}

void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;                    /* base: no disks */
    hanoi(n - 1, from, to, via);           /* clear the way */
    printf("%c %c\\n", from, to);           /* move the largest */
    hanoi(n - 1, via, from, to);           /* bring them back on top */
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The largest',
          ask: 'Write max of a list by recursion, in words.',
          work: ['Sentence: big(i) is the largest from place i to the end.', 'Base: at the last place it is that element.', 'Step: the larger of a[i] and big(i + 1).'],
          answer: 'three lines, and nothing had to be traced',
        },
        {
          title: 'What is wrong?',
          ask: '`f(n)`: if n = 0 return 1, else return n · f(n − 2). Try n = 5.',
          work: ['5, 3, 1, −1, −3, …', 'It jumps over 0.'],
          answer: 'it never stops for odd n; use n ≤ 0 or a second base case',
        },
        {
          title: 'Hanoi',
          ask: 'Move 3 disks from A to C. How many moves, if 2 disks take 3 moves?',
          work: ['Two disks to B: 3. The large one to C: 1.', 'Two disks from B to C: 3.'],
          answer: '7',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Delegating work', md: 'A manager gives most of the job away, trusts the result, and adds the last part.' },
        { place: 'Definitions', md: '"Your ancestors are your parents and their ancestors." The definition uses itself, and is still clear.' },
        { place: 'Mathematical proofs', md: 'Proof by induction is the same argument, written on paper.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-bc-trust', 'rec-q-bc-progress', 'rec-q-bc-hanoi-10', 'rec-q-bc-digits', 'rec-q-bc-fill-power'] },
    {
      t: 'deeper',
      title: 'Why trust is a proof',
      blocks: [
        {
          t: 'md',
          md: 'Claim: `sum(i)` returns a[i] + … + a[n−1] for every i from n down to 0. **Base:** sum(n) returns 0, the sum of nothing. **Step:** if sum(i + 1) is right, then a[i] + sum(i + 1) is the sum from i. By induction on n − i, every call is right. You never traced a call, yet you proved them all.',
        },
        {
          t: 'md',
          md: '**Hanoi is optimal.** The largest disk must move at least once, and when it moves the other n − 1 disks must all be on the third peg. Getting them there takes at least M(n − 1) moves, and putting them back on top takes at least M(n − 1) more. So M(n) ≥ 2M(n − 1) + 1, and the recursion achieves exactly that: M(n) = 2ⁿ − 1.',
        },
        {
          t: 'md',
          md: '**Choosing the base case.** Pick the smallest input the step cannot reduce further. For strings it is usually the empty string; for numbers 0 or 1; for ranges an empty range (lo > hi). A base case that is too large (stopping at n = 2) is fine if it is answered correctly; one that some inputs skip past (stopping at n = 0 while stepping by 2) never stops.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 3. The recursion tree ───────────────────────── */

export const recursionTree: Page = {
  id: 'recursion-tree',
  title: 'The recursion tree',
  summary: 'Draw one node per call: the number of nodes is the running time, the height is the stack space.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'You tell a secret to two friends. Each of them tells two others, and each of those tells two more. After 20 rounds, how many people have just heard it? **More than ten lakh.** Functions that call themselves twice do the same.',
    },
    {
      t: 'why',
      problem: 'fib(50) is a two-line function. You start it and wait. And wait. Nothing in the code looks slow.',
      first: 'Count the lines: "two calls, so about twice the work".',
      hurts: 'Each call makes two more, and each of those two more. The work doubles again and again. fib(50) needs about 4,000 crore calls.',
      idea: '**Draw the calls as a tree.** Its nodes are the time, and its height is the memory. Now you can see the cost, and also the work that is done twice.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Node', md: 'One call, drawn as a circle.' },
        { term: 'Branch', md: 'A line from a call to a call that it makes.' },
        { term: 'Leaf', md: 'A call that makes no further calls: a base case.' },
        { term: 'Height', md: 'The longest way from the top to a leaf.' },
        { term: 'Subset', md: 'Any choice of items, from none to all.' },
      ],
    },
    { t: 'viz', algo: 'rec-secret', caption: 'Each round is one level of the tree, and holds more people than all the rounds before it.' },
    {
      t: 'think',
      items: [
        { ask: 'The function has two lines. Why does it take so long?', md: 'Lines don’t cost time, **calls** do. So count the calls.' },
        { ask: 'How do I count calls that make calls?', md: 'Draw them. One circle for each call, a line to each call it makes. Now I can count circles.' },
        { ask: 'Is there a pattern in the rows?', md: 'With two calls each, the rows have 1, 2, 4, 8 circles. The last row has more than all others together.' },
        { ask: 'Does all of it need memory at the same time?', md: 'No. At any moment only one path from the top is open. So memory is the **height**, and time is the **number of circles**.' },
        { ask: 'Do I see the same circle twice?', md: 'If so, work is repeated, and it can be saved. Remember this for memoisation.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-fib-tree',
      caption: 'One node per call. The same small values appear again and again.',
      ask: [{ at: 'call', nth: 2, q: 'rec-q-ask-fib-calls' }],
    },
    {
      t: 'md',
      md: 'A function that makes **b** calls per level, **d** levels deep, has up to bᵈ leaves. Time is the total work over all nodes; stack space is only the tree’s **height**, because just one root-to-leaf path is active at a time. The same tree shape shows up when you list choices: take or skip each item gives 2ⁿ subsets, choosing the next item from those left gives n! orderings.',
    },
    {
      t: 'idea',
      md: '**Time = nodes of the recursion tree; space = its height.**',
      points: ['b calls per node, depth d: about bᵈ nodes', 'Subsets: 2ⁿ leaves; orderings: n! leaves', 'Repeated nodes are wasted work: lesson 7 removes them'],
    },
    {
      t: 'steps',
      title: 'By hand: draw fib(4)',
      items: [
        { title: 'The top', md: 'fib(4) calls fib(3) and fib(2).' },
        { title: 'One level down', md: 'fib(3) calls fib(2) and fib(1). The other fib(2) calls fib(1) and fib(0).' },
        { title: 'The last level', md: 'The fib(2) under fib(3) calls fib(1) and fib(0).' },
        { title: 'Count the nodes', md: '1 + 2 + 4 + 2 = 9 calls, to add up a 3.' },
        { title: 'Spot the waste', md: 'fib(2) is worked out twice. For fib(50) such repeats are nearly all of the work.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-subsets',
      caption: 'Take or skip each letter. Every leaf is one subset.',
      ask: [{ at: 'take', nth: 2, q: 'rec-q-ask-subsets' }],
    },
    {
      t: 'code',
      title: 'Every subset and every ordering',
      code: {
        cpp: `void subsets(const string& s, int i, string& cur, vector<string>& out) {
    if (i == (int)s.size()) { out.push_back(cur); return; }
    cur.push_back(s[i]); subsets(s, i + 1, cur, out);   // take s[i]
    cur.pop_back();      subsets(s, i + 1, cur, out);   // skip s[i]
}

void orders(const string& s, vector<bool>& used, string& cur, vector<string>& out) {
    if (cur.size() == s.size()) { out.push_back(cur); return; }
    for (size_t i = 0; i < s.size(); i++) if (!used[i]) {
        used[i] = true; cur.push_back(s[i]);
        orders(s, used, cur, out);
        cur.pop_back(); used[i] = false;                // undo the choice
    }
}`,
        java: `static void subsets(String s, int i, StringBuilder cur, List<String> out) {
    if (i == s.length()) { out.add(cur.toString()); return; }
    cur.append(s.charAt(i)); subsets(s, i + 1, cur, out);   // take
    cur.setLength(cur.length() - 1); subsets(s, i + 1, cur, out);   // skip
}

static void orders(String s, boolean[] used, StringBuilder cur, List<String> out) {
    if (cur.length() == s.length()) { out.add(cur.toString()); return; }
    for (int i = 0; i < s.length(); i++) if (!used[i]) {
        used[i] = true; cur.append(s.charAt(i));
        orders(s, used, cur, out);
        cur.setLength(cur.length() - 1); used[i] = false;   // undo
    }
}`,
        python: `def subsets(s, i=0, cur='', out=None):
    out = [] if out is None else out
    if i == len(s):
        out.append(cur)
        return out
    subsets(s, i + 1, cur + s[i], out)     # take s[i]
    subsets(s, i + 1, cur, out)            # skip s[i]
    return out


def orders(s, used=None, cur='', out=None):
    used = used or [False] * len(s)
    out = [] if out is None else out
    if len(cur) == len(s):
        out.append(cur)
        return out
    for i, ch in enumerate(s):
        if not used[i]:
            used[i] = True
            orders(s, used, cur + ch, out)
            used[i] = False                # undo the choice
    return out`,
        js: `function subsets(s, i = 0, cur = '', out = []) {
  if (i === s.length) { out.push(cur); return out; }
  subsets(s, i + 1, cur + s[i], out);    // take s[i]
  subsets(s, i + 1, cur, out);           // skip s[i]
  return out;
}

function orders(s, used = new Array(s.length).fill(false), cur = '', out = []) {
  if (cur.length === s.length) { out.push(cur); return out; }
  for (let i = 0; i < s.length; i++) if (!used[i]) {
    used[i] = true;
    orders(s, used, cur + s[i], out);
    used[i] = false;                     // undo the choice
  }
  return out;
}`,
        c: `/* prints every subset of s[i..], with cur[0..len) taken so far */
void subsets(const char *s, int n, int i, char *cur, int len) {
    if (i == n) { cur[len] = '\\0'; puts(cur); return; }
    cur[len] = s[i]; subsets(s, n, i + 1, cur, len + 1);   /* take */
    subsets(s, n, i + 1, cur, len);                         /* skip */
}

void orders(const char *s, int n, int *used, char *cur, int len) {
    if (len == n) { cur[len] = '\\0'; puts(cur); return; }
    for (int i = 0; i < n; i++) if (!used[i]) {
        used[i] = 1; cur[len] = s[i];
        orders(s, n, used, cur, len + 1);
        used[i] = 0;                                        /* undo */
    }
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Common recursion trees',
      rows: [
        { op: 'One call, n − 1 (factorial, sum)', time: 'O(n)', space: 'O(n)' },
        { op: 'Two calls, n − 1 and n − 2 (plain fib)', time: 'O(1.618ⁿ)', space: 'O(n)' },
        { op: 'Take or skip each of n items', time: 'O(2ⁿ · n)', space: 'O(n)' },
        { op: 'Every ordering of n items', time: 'O(n! · n)', space: 'O(n)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Yes or no',
          ask: 'A function makes 2 calls and goes 10 levels deep. How many calls are in the last row? How many are open at once?',
          work: ['2¹⁰ = 1,024.', 'One path: 11 with the top.'],
          answer: '1,024 and 11',
        },
        {
          title: 'Outfits',
          ask: '3 shirts, 2 trousers, 2 pairs of shoes. Draw it as a tree: how many leaves?',
          work: ['First row 3 branches, each with 2, each with 2.', '3 · 2 · 2.'],
          answer: '12',
        },
        {
          title: 'Subsets by hand',
          ask: 'All subsets of {a, b, c}: how many, and which contain a?',
          work: ['Each item in or out: 2 · 2 · 2 = 8.', 'With a: a, ab, ac, abc.'],
          answer: '8 in all, 4 with a',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Family trees', md: 'Two parents, four grandparents, eight great-grandparents: doubling with each level.' },
        { place: 'Choosing a thali', md: 'Take or leave each of 10 dishes: 2¹⁰ = 1,024 different plates.' },
        { place: 'Chess programs', md: 'Each move has many replies. The tree is so big that programs look only some levels deep.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-tree-double', 'rec-q-tree-perm', 'rec-q-tree-space', 'rec-q-tree-repeat'] },
    {
      t: 'deeper',
      title: 'Orderings: choose, recurse, undo',
      blocks: [
        {
          t: 'md',
          md: 'For orderings, every level chooses one unused item for the next place. After the recursive call returns, the choice is **undone** so the next item can be tried. This choose–recurse–undo pattern is **backtracking**, and it solves N-Queens, Sudoku and word searches (the Backtracking chapter goes much further).',
        },
        { t: 'viz', algo: 'rec-permutations', caption: 'n choices, then n − 1, …: n! leaves.' },
        {
          t: 'md',
          md: '**Counting the fib tree.** calls(n) = 1 + calls(n − 1) + calls(n − 2) with calls(0) = calls(1) = 1 solves to 2·fib(n + 1) − 1. fib grows like φⁿ/√5 with φ ≈ 1.618, so fib(50) makes about 4·10¹⁰ calls. The tree has only n + 1 different labels, though: fib(0) to fib(n). That gap is the whole case for memoisation.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 4. Recursion on arrays and strings ───────────────────────── */

export const arraysStrings: Page = {
  id: 'arrays-strings',
  title: 'Recursion on arrays and strings',
  summary: 'Shrink a range from one end, from both ends, or by half, passing indices instead of copies.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Most recursion on arrays and strings shrinks a range [i, j]. Take one element off the front, one off each end, or throw half away. The rest is the same problem, smaller.',
    },
    {
      t: 'why',
      problem: 'You know how to recurse on a number: n, n − 1, n − 2. But the problem in front of you is a list of names or a word.',
      first: 'Cut off the first item, make a new list from the rest, and call yourself on it.',
      hurts: 'Making that new list copies nearly everything, in every call. A lakh of items means about 500 crore copies.',
      idea: 'Leave the data where it is. Pass two **positions** that say which part is meant. The part gets smaller, and nothing is copied.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Range [lo, hi]', md: 'The part of the array this call looks after, both ends included.' },
        { term: 'Slice', md: 'A new array made from a part of the old one. It costs a copy.' },
        { term: 'Halving', md: 'Keeping only one half of the range in the next call.' },
      ],
    },
    { t: 'viz', algo: 'rec-onion', caption: 'Only lo and hi change. The word itself is never touched.' },
    {
      t: 'think',
      items: [
        { ask: 'A number gets smaller by subtracting 1. How does a list get smaller?', md: 'I look at a part of it: all but the first, all but both ends, or one half.' },
        { ask: 'Do I have to cut the part out?', md: 'That would copy it, in every call. But a part can be **named** by two positions: from lo to hi.' },
        { ask: 'Which part should I hand on?', md: 'The one that leaves me with a small job. For a palindrome: I check the two ends, the rest is a smaller word.' },
        { ask: 'When is the part so small that I know the answer?', md: 'One element or none: lo ≥ hi. Always ask whether the **empty** part is handled.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-reverse',
      caption: 'Swap the two ends; the middle is a smaller reverse.',
      ask: [{ at: 'swap', nth: 1, q: 'rec-q-ask-reverse' }],
    },
    {
      t: 'md',
      md: 'Pass **indices**, not slices: `rev(s, i + 1, j − 1)` costs O(1) per call, but `rev(s[1:-1])` copies the string every time and turns O(n) into O(n²). Three shapes cover most problems. **One end:** sum, is-sorted, replace pi. **Both ends:** reverse, palindrome. **Halving:** binary search keeps only the half that can hold the answer, so it needs only O(log n) calls.',
    },
    {
      t: 'idea',
      md: '**Shrink a range [lo, hi] and pass the indices, never a copy.**',
      points: ['One end: f(i) uses f(i + 1)', 'Both ends: f(i, j) uses f(i + 1, j − 1)', 'Halving: f(lo, hi) uses one half, O(log n) calls'],
    },
    {
      t: 'steps',
      title: 'By hand: is "level" a palindrome?',
      items: [
        { title: 'pal(0, 4)', md: 'l and l are equal. The answer is whatever pal(1, 3) says.' },
        { title: 'pal(1, 3)', md: 'e and e are equal. Ask pal(2, 2).' },
        { title: 'pal(2, 2)', md: 'One letter is always a palindrome. Base case: true.' },
        { title: 'Back up', md: 'true, true, true. Three calls, no copies; only two numbers changed each time.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rec-binary-search',
      caption: 'Each call keeps only the half that can hold x.',
      ask: [{ at: 'call', nth: 1, q: 'rec-q-ask-bsearch' }],
    },
    {
      t: 'code',
      title: 'Palindrome check and binary search, with indices',
      code: {
        cpp: `bool pal(const string& s, int i, int j) {
    if (i >= j) return true;                 // 0 or 1 letters
    if (s[i] != s[j]) return false;
    return pal(s, i + 1, j - 1);             // both ends shrink
}

int find(const vector<int>& a, int lo, int hi, int x) {
    if (lo > hi) return -1;                  // empty range
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    return x < a[mid] ? find(a, lo, mid - 1, x) : find(a, mid + 1, hi, x);
}`,
        java: `static boolean pal(String s, int i, int j) {
    if (i >= j) return true;                 // 0 or 1 letters
    if (s.charAt(i) != s.charAt(j)) return false;
    return pal(s, i + 1, j - 1);             // both ends shrink
}

static int find(int[] a, int lo, int hi, int x) {
    if (lo > hi) return -1;                  // empty range
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    return x < a[mid] ? find(a, lo, mid - 1, x) : find(a, mid + 1, hi, x);
}`,
        python: `def pal(s, i, j):
    if i >= j:
        return True                          # 0 or 1 letters
    if s[i] != s[j]:
        return False
    return pal(s, i + 1, j - 1)              # both ends shrink


def find(a, lo, hi, x):
    if lo > hi:
        return -1                            # empty range
    mid = (lo + hi) // 2
    if a[mid] == x:
        return mid
    return find(a, lo, mid - 1, x) if x < a[mid] else find(a, mid + 1, hi, x)`,
        js: `function pal(s, i, j) {
  if (i >= j) return true;                   // 0 or 1 letters
  if (s[i] !== s[j]) return false;
  return pal(s, i + 1, j - 1);               // both ends shrink
}

function find(a, lo, hi, x) {
  if (lo > hi) return -1;                    // empty range
  const mid = (lo + hi) >> 1;
  if (a[mid] === x) return mid;
  return x < a[mid] ? find(a, lo, mid - 1, x) : find(a, mid + 1, hi, x);
}`,
        c: `int pal(const char *s, int i, int j) {
    if (i >= j) return 1;                    /* 0 or 1 letters */
    if (s[i] != s[j]) return 0;
    return pal(s, i + 1, j - 1);             /* both ends shrink */
}

int find(const int *a, int lo, int hi, int x) {
    if (lo > hi) return -1;                  /* empty range */
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    return x < a[mid] ? find(a, lo, mid - 1, x) : find(a, mid + 1, hi, x);
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Shapes of range recursion',
      rows: [
        { op: 'One end (sum, is-sorted)', time: 'O(n)', space: 'O(n) stack' },
        { op: 'Both ends (reverse, palindrome)', time: 'O(n)', space: 'O(n/2) stack' },
        { op: 'Halving (binary search)', time: 'O(log n)', space: 'O(log n) stack' },
        { op: 'Slicing a copy at every call', time: 'O(n²)', note: 'avoid it' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Sum of a part',
          ask: 'Write the sum of a[lo … hi] by recursion, in words.',
          work: ['If lo > hi: 0.', 'Else a[lo] + the sum of lo + 1 to hi.'],
          answer: 'the array stays, only lo moves',
        },
        {
          title: 'Halving',
          ask: 'Search 23 in 4 9 15 23 30 42 57 with lo and hi.',
          work: ['lo 0, hi 6: the middle is 23.', 'Found at the first look.'],
          answer: 'index 3 after 1 look',
        },
        {
          title: 'What does a copy cost?',
          ask: 'A list of 1,000. Each call copies all but the first element. How many copies in all?',
          work: ['999 + 998 + … + 1.', '999 · 1000 / 2.'],
          answer: '4,99,500 for a job of 1,000 steps',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A dictionary', md: 'Open it in the middle and keep one half: a recursion that throws half away each time.' },
        { place: 'Peeling an onion', md: 'Both ends move inwards, and the inside is a smaller onion.' },
        { place: 'Checking brackets and formats', md: 'The outer pair is checked, and the inside is the same question again.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['rec-q-as-copy', 'rec-q-as-bs-max', 'rec-q-as-pal', 'rec-q-as-pi'] },
    {
      t: 'deeper',
      title: 'Palindromes, and when to stop recursing',
      blocks: [
        { t: 'viz', algo: 'rec-palindrome', caption: 'Compare the ends; the middle decides the rest.' },
        {
          t: 'md',
          md: 'Every one of these functions is also easy to write as a loop, and in production code the loop is usually better: no stack limit, no call overhead. Recursion earns its place when the shape of the problem branches (trees, subsets, divide and conquer) or when the recursive version is much clearer. Seeing the simple cases recursively first is what makes the branching ones feel natural.',
        },
        {
          t: 'md',
          md: '**Strings in Java, Python and JavaScript cannot change.** To reverse in place, turn the string into a character array or list, recurse on it, then join it back. `s = s + c` inside a recursion builds a new string at every level, the same O(n²) trap as slicing.',
        },
      ],
    },
  ],
}
