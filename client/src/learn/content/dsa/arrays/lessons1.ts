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
      t: 'why',
      title: 'Why arrays exist',
      problem: 'A teacher has the marks of 60 students and wants the mark of roll number 41, then of roll number 7, then the average.',
      first: 'Make 60 variables: `m1`, `m2`, `m3` and so on.',
      hurts: 'You cannot write "give me m*k*" for a k that is known only while the program runs. A loop cannot walk over 60 different names either.',
      idea: 'Use **one name and a number**. Put all 60 marks side by side, call the row `marks`, and reach each one by its position: `marks[41]`.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Memory', md: 'One very long street of numbered boxes. Every value of a program lives in some of them.' },
        { term: 'Address', md: 'The number of a box, like a house number.' },
        { term: 'Element', md: 'One value of the array.' },
        { term: 'Index', md: 'The position of an element, counted from 0. It says how far to go from the start.' },
        { term: 'Contiguous', md: 'Side by side, with no gaps.' },
      ],
    },
    { t: 'viz', algo: 'arr-train', caption: 'One multiplication replaces 40 looks. Try seat 59 and seat 0.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I want to say to the computer?', md: '"Give me mark number k", where k is known only while the program runs. So the position has to be a **number**, not part of a name.' },
        { ask: 'How could it find number k without reading the others?', md: 'If all of them take the same room and lie side by side, the place can be calculated: start + k · size.' },
        { ask: 'What does this cost me?', md: 'Two promises. All elements have one size, and no gaps are allowed. That is why inserting in the middle will be hard later.' },
        { ask: 'Why does counting start at 0?', md: 'The number says how many elements to **jump over**. Before the first one there are none. Now you have built an **array**.' },
      ],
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
      t: 'steps',
      title: 'By hand: where is arr[3]?',
      items: [
        { title: 'The array', md: '`4 8 15 16 23`, five whole numbers of 4 bytes each. The first one lies at address 1000.' },
        { title: 'Walk one slot', md: '`arr[1]` starts right after `arr[0]`: 1000 + 4 = 1004.' },
        { title: 'Jump three slots', md: '`arr[3]` is at 1000 + 3 × 4 = 1012. No need to look at the slots between.' },
        { title: 'The same for any index', md: 'One multiplication and one addition, for slot 3 or slot 3 crore. That is why reading by index is O(1).' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'An address',
          ask: 'The array starts at 2000, each number takes 8 bytes. Where is element 6?',
          work: ['Jump over 6 elements: 6 · 8 = 48.', '2000 + 48.'],
          answer: 'at 2048',
        },
        {
          title: 'The last one',
          ask: 'An array has 25 elements. What is the index of the last?',
          work: ['The first is 0, so one is always "used up" by 0.', '25 − 1.'],
          answer: '24; index 25 is outside',
        },
        {
          title: 'Middle',
          ask: 'Which index is in the middle of an array with 9 elements? And with 8?',
          work: ['9: indices 0 to 8, the middle is 4.', '8: 0 to 7, there are two: 3 and 4. Rounding down gives 3.'],
          answer: '4, and 3 with (0 + 7) / 2 rounded down',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Train seats and lockers', md: 'Equal places in a row with numbers. You go straight to yours.' },
        { place: 'Photos', md: 'A picture is an array of pixels, and the position tells where each one is on the screen.' },
        { place: 'Sound', md: 'A song is an array of samples, 44,100 for each second on a CD.' },
        { place: 'When not to use one', md: 'When things are often added or removed in the middle, or looked up by name and not by number.' },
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
      t: 'why',
      problem: `A shop owner wants the day's total, the biggest bill and the number of bills above ₹500.`,
      first: 'Go through the bills once for the total, again for the biggest, again for the count.',
      hurts: 'Three walks for one stack of paper. With a crore of bills read from a disk, each walk is the slow part.',
      idea: 'Walk **once** and carry a small note with you. At each bill, update every answer. When the walk ends, all the answers are ready.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Traversal', md: 'Visiting every element once, usually from left to right.' },
        { term: 'Running answer', md: 'The correct answer for the part seen so far.' },
        { term: 'Pass', md: 'One complete walk through the array.' },
      ],
    },
    { t: 'viz', algo: 'arr-three-walks', caption: 'One note with three boxes saves two walks.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I have to know at the end?', md: 'Write it down first: total, biggest, count above ₹500. These are exactly the boxes I will need.' },
        { ask: 'Standing at one bill, what do I need from the earlier ones?', md: 'Not the bills themselves. Only the three answers **so far**.' },
        { ask: 'How does each answer change with one new bill?', md: 'Total: add it. Biggest: take it if it is larger. Count: plus 1 if it is above 500. Each is one small step.' },
        { ask: 'What do I start with?', md: 'What is true before any bill: total 0, count 0. For the biggest there is no such number, so take the first bill. This is a **one-pass traversal**.' },
      ],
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
      t: 'steps',
      title: 'By hand: bills 300, 750, 120, 900',
      items: [
        { title: 'Start', md: 'Take the first bill: total 300, biggest 300, above ₹500: 0.' },
        { title: '750', md: 'Total 1050, biggest 750, count 1.' },
        { title: '120', md: 'Total 1170. The biggest and the count stay.' },
        { title: '900', md: 'Total 2070, biggest 900, count 2. One pass, three answers.' },
      ],
    },
    {
      t: 'idea',
      md: '**Carry the answer so far as you walk: one pass, O(n) time, O(1) space.**',
      points: ['Initialise from the first element, not from 0', 'Use a 64-bit sum when values or n are large', 'Need two answers? Carry both in the same pass'],
    },
    onePassCode,
    {
      t: 'examples',
      items: [
        {
          title: 'The second biggest',
          ask: 'Bills 40, 90, 70, 95, 60. Keep the two biggest in one walk.',
          work: ['40, then 90 and 40.', '70 beats 40: 90 and 70.', '95 beats 90: 95 and 90. 60 changes nothing.'],
          answer: '95 and 90',
        },
        {
          title: 'Is it sorted?',
          ask: 'How do you see in one walk if 3, 7, 7, 12, 11 is in order?',
          work: ['Compare each one with the one before it.', '3 ≤ 7, 7 ≤ 7, 7 ≤ 12, but 12 > 11.'],
          answer: 'not sorted; stop at the first pair that falls',
        },
        {
          title: 'The longest dry time',
          ask: 'Rain or not: R – – R – – – R. The longest run without rain?',
          work: ['Keep the run so far and the best.', '1, 2, back to 0 at R, 1, 2, 3, back to 0.'],
          answer: '3 days',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A cricket scoreboard', md: 'Total, wickets and highest score are updated after every ball. Nobody replays the innings.' },
        { place: 'Fitness apps', md: 'Steps today and the best day so far are running answers.' },
        { place: 'Data too big for memory', md: 'If the running answer is small, the data can stream past and never be stored.' },
      ],
    },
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
      t: 'why',
      problem: 'The class list is in alphabetical order. A new student, Bina, joins, and she belongs between Asha and Chetan.',
      first: 'Write her name into the slot after Asha.',
      hurts: 'That slot holds Chetan. Writing there erases him, because an array has no empty space between its elements.',
      idea: 'Make room first. Everyone after the gap moves one place, starting from the **far end** so that nobody is overwritten.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Shift', md: 'Move an element to the slot next to it.' },
        { term: 'Gap', md: 'The slot that becomes free, or that has to be closed.' },
        { term: 'Overwrite', md: 'Write into a slot that still holds a value. The old value is lost.' },
      ],
    },
    { t: 'viz', algo: 'arr-bench', caption: 'The person next to the free place has to move first.' },
    {
      t: 'think',
      items: [
        { ask: 'Where does the new element go?', md: 'Between two neighbours. But an array has no space between neighbours, so I must make a gap.' },
        { ask: 'Where is there free room at all?', md: 'Only behind the last element. So the gap has to travel from the end to my place.' },
        { ask: 'Who moves first?', md: 'The last one, into the free room. That frees its own place for the next. The other way round, each one would overwrite its neighbour.' },
        { ask: 'And when I delete?', md: 'Now a gap is there, and must travel **to the end**. So the neighbour on the right moves first.' },
        { ask: 'What decides the cost?', md: 'How many stand behind the place. At the front all n, at the end none.' },
      ],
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
      t: 'steps',
      title: 'By hand: put 11 at index 1 of 3 8 14 20',
      items: [
        { title: 'Start at the far end', md: '20 moves right: `3 8 14 _ 20`.' },
        { title: 'Then its neighbour', md: '14 moves right: `3 8 _ 14 20`.' },
        { title: 'Then the last one in the way', md: '8 moves right: `3 _ 8 14 20`.' },
        { title: 'Write', md: '11 goes into the gap: `3 11 8 14 20`. Three moves and one write.' },
        { title: 'What if you start at the left?', md: '8 would land on 14, then that 8 on 20. You would end with `3 11 8 8 8`.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'How many moves?',
          ask: 'A list of 10. Insert at index 7. How many elements move? And at index 0?',
          work: ['Indices 7, 8 and 9 stand behind the place.', 'At index 0 all of them do.'],
          answer: '3 and 10',
        },
        {
          title: 'Delete',
          ask: 'Delete index 1 from 5 8 2 9. Show the moves.',
          work: ['2 moves to index 1: 5 2 _ 9.', '9 moves to index 2: 5 2 9.'],
          answer: '5 2 9 after 2 moves',
        },
        {
          title: 'When order does not matter',
          ask: 'Delete index 1 from 5 8 2 9 with a single move.',
          work: ['Put the last element into the gap: 5 9 2.', 'Make the list one shorter.'],
          answer: '5 9 2: O(1), but the order has changed',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A queue with a pushed-in friend', md: 'Everyone behind takes one step back.' },
        { place: 'Typing in the middle of a line', md: 'All letters after the cursor move. Editors use cleverer structures for long texts.' },
        { place: 'When not to use an array', md: 'Many changes at the front or in the middle. Linked lists, deques and trees were made for that.' },
      ],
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
      t: 'why',
      problem: 'You are handed a pile of answer sheets in no order and asked for roll number 41.',
      first: 'Open the pile somewhere that feels right.',
      hurts: 'If it is not there, you have learnt nothing about the rest. You might check a sheet twice and miss another.',
      idea: 'Go from the top and never skip one. Each look either ends the search or rules out one sheet for good. In an unordered pile nothing can beat this.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Target', md: 'The value you are looking for.' },
        { term: 'Match', md: 'An element equal to the target.' },
        { term: '−1', md: 'The usual answer for "not here", because no index is negative.' },
        { term: 'Sorted', md: 'In increasing order. Only then does one look tell you something about many elements.' },
      ],
    },
    { t: 'viz', algo: 'arr-keys', caption: 'Set the pocket to 8: the key is not there. How many looks does a sure "no" take?' },
    {
      t: 'think',
      items: [
        { ask: 'Does one look tell me anything about the other places?', md: 'In an unordered row, no. So each place has to be looked at for itself.' },
        { ask: 'How do I make sure that none is left out and none is seen twice?', md: 'Go in order: 0, 1, 2, … Then one number says it all: everything before i has been checked.' },
        { ask: 'When may I stop?', md: 'At the first match. For a "no" only at the very end, because the last place could be the one.' },
        { ask: 'Could anything be faster?', md: 'Not without knowing more. If a method skips one place, I can hide the target there. **Linear search** is the best for a row without order.' },
        { ask: 'And if the row were sorted?', md: 'Then one look **would** tell me about the others. Keep that thought for binary search.' },
      ],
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
      t: 'steps',
      title: 'By hand: look for 27, then for 9, in 14 3 27 5',
      items: [
        { title: 'Index 0', md: '14 is not 27. Go on.' },
        { title: 'Index 1', md: '3 is not 27. Go on.' },
        { title: 'Index 2', md: '27 is the target. Stop and answer 2, after 3 looks.' },
        { title: 'Now 9', md: '14, 3, 27, 5: none is 9. All four looks were needed before we may say −1.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Last place',
          ask: 'Find the last 7 in 7 2 7 5 7 1. From which side do you walk?',
          work: ['From the left you must go to the end to be sure.', 'From the right: 1, then 7. Stop.'],
          answer: 'from the right: index 4 after 2 looks',
        },
        {
          title: 'Closest price',
          ask: 'You have ₹50. Prices 62, 44, 53, 71, 48. Which is closest to 50?',
          work: ['Distances: 12, 6, 3, 21, 2.', 'Keep the smallest distance while walking.'],
          answer: '48',
        },
        {
          title: 'Many searches',
          ask: 'You search the same 1,000 names 1,000 times. The cost, and a better idea?',
          work: ['Up to 1,000 · 1,000 = 10 lakh looks.', 'Sort once, then halve: about 10 looks each.'],
          answer: 'sorting pays off when you search often',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Lost keys', md: 'You check each pocket once, in some order. There is no hint.' },
        { place: 'Search inside a page', md: 'The browser goes through the text from the top.' },
        { place: 'Short lists', md: 'For ten or twenty items this is the right choice. Sorting them first would cost more.' },
      ],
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
    {
      t: 'why',
      problem: 'A duty list of 7 people changes every day: the last three go to the front, and the rest move back.',
      first: 'Move everyone one place, and do that three times.',
      hurts: 'Each round moves all n people, so k rounds cost n × k moves. For a lakh of entries turned by 50,000 that is 500 crore moves.',
      idea: 'The list is two blocks that must swap places. Turn the whole list round: the blocks are now in the right order, but each one is back to front. Turn each block round, and it is done.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Reverse', md: 'First becomes last and last becomes first.' },
        { term: 'Rotate right by k', md: 'The last k elements come to the front, and the order inside each block is kept.' },
        { term: 'In place', md: 'Without a second array. Only a few extra variables are used.' },
        { term: 'k mod n', md: 'What is left of k after full turns. Seven people turned 10 times stand as if turned 3 times.' },
      ],
    },
    { t: 'viz', algo: 'arr-roster', caption: 'Two blocks change places with three turns.' },
    {
      t: 'think',
      items: [
        { ask: 'What does "rotate" really do?', md: 'Look at 1 2 3 4 | 5 6 7. Nobody inside a block changes order. **Two blocks change places**, and that is all.' },
        { ask: 'Which simple tool moves the right part to the front?', md: 'Turning the whole row round: 7 6 5 | 4 3 2 1. The right block is in front.' },
        { ask: 'What is wrong now?', md: 'Only that each block is back to front.' },
        { ask: 'Which tool repairs that?', md: 'The same one again, used on each block: 5 6 7 | 1 2 3 4. Three reversals, and one box for swapping.' },
        { ask: 'What if k is larger than n?', md: 'After n steps everything is where it was. So only k mod n counts.' },
      ],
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
      t: 'steps',
      title: 'By hand: 1 2 3 4 5 6 7, rotate right by 3',
      items: [
        { title: 'See the blocks', md: '`1 2 3 4` and `5 6 7`. We want `5 6 7` first.' },
        { title: 'Reverse everything', md: '`7 6 5 4 3 2 1`. The right block is in front, but backwards.' },
        { title: 'Reverse the first 3', md: '`5 6 7 4 3 2 1`.' },
        { title: 'Reverse the rest', md: '`5 6 7 1 2 3 4`. Done, and no element was written more than twice.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'To the left',
          ask: 'Rotate A B C D E to the left by 2. Which blocks change places?',
          work: ['A B | C D E.', 'C D E goes to the front.'],
          answer: 'C D E A B; the same as right by 3',
        },
        {
          title: 'A large k',
          ask: 'Rotate 5 people by 12 places. What do you really do?',
          work: ['12 = 2 · 5 + 2.', 'Two full rounds change nothing.'],
          answer: 'rotate by 2',
        },
        {
          title: 'Words',
          ask: 'Turn "sun is hot" into "hot is sun", with reversals only.',
          work: ['Turn all letters: "toh si nus".', 'Turn each word: "hot is sun".'],
          answer: 'the same trick: all, then each block',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Duty and cleaning rosters', md: 'The same list, turned a little each week.' },
        { place: 'Photo carousels', md: 'Swiping turns the list of pictures by one.' },
        { place: 'Undoing a reversal', md: 'Reversing twice gives the original back. That is why the trick works.' },
      ],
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
      t: 'why',
      problem: 'A chat app stores messages in an array. An array has a fixed length, and you do not know if there will be 5 messages or 50,000.',
      first: 'Reserve room for 10 lakh messages, to be safe.',
      hurts: 'Most chats have 20 messages, so nearly all of that memory is wasted. And one day somebody writes message number 10,00,001.',
      idea: 'Start small. When the block is full, take one **twice as big**, copy the values over and go on. Moving gets rarer each time.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Size', md: 'How many values are stored now.' },
        { term: 'Capacity', md: 'How many values the present block can hold.' },
        { term: 'Allocate', md: 'Ask the system for a block of memory.' },
        { term: 'Amortised O(1)', md: 'Now and then one push is slow, but the total divided by the number of pushes stays constant.' },
      ],
    },
    { t: 'viz', algo: 'arr-party', caption: 'Change the number of guests and see how few moves there are.' },
    {
      t: 'think',
      items: [
        { ask: 'The array is full. Can I just use the memory behind it?', md: 'Something else may live there. So I have to take a new, larger block and copy everything over.' },
        { ask: 'How much larger?', md: 'One more: the very next push copies everything again. Let me count: 1 + 2 + 3 + … is about n²/2.' },
        { ask: 'What if I take twice as much?', md: 'Then n more pushes are free after each move. Copies: 1 + 2 + 4 + … is less than 2n in all.' },
        { ask: 'What do I pay for that?', md: 'Room that is not used yet, but never more than about half. Memory is traded for time. That is a **dynamic array**.' },
      ],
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
      t: 'steps',
      title: 'By hand: push 5, 7, 2, 9, 4 with capacity 2 at first',
      items: [
        { title: 'Push 5 and 7', md: 'Size 2, capacity 2. The block is full.' },
        { title: 'Push 2', md: 'No room. Take capacity 4, copy 2 values, write 2. Size 3.' },
        { title: 'Push 9', md: 'There is room: one write. Size 4, full again.' },
        { title: 'Push 4', md: 'Take capacity 8, copy 4 values, write 4. Size 5.' },
        { title: 'Add it up', md: '5 writes and 6 copies. The next three pushes cost one write each.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Count the copies',
          ask: 'Start with room for 1, double when full, push 10 values. How many copies?',
          work: ['Moves happen with 1, 2, 4 and 8 values inside.', '1 + 2 + 4 + 8.'],
          answer: '15 copies, room for 16',
        },
        {
          title: 'Three times as large',
          ask: 'Room 1, then 3, 9, 27. How many copies for 20 pushes?',
          work: ['Moves with 1, 3 and 9 values inside.', '1 + 3 + 9 = 13.'],
          answer: '13 copies, but 7 of 27 places stay empty',
        },
        {
          title: 'You know the number',
          ask: 'You will store exactly 5,000 marks. What do you do?',
          work: ['Ask for room for 5,000 at once (`reserve`).', 'No move will ever be needed.'],
          answer: 'reserve first, then push',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'The list of your language', md: `\`vector\`, \`ArrayList\` and Python's \`list\` are this structure.` },
        { place: 'Reading a file of unknown length', md: 'Lines are appended until the file ends.' },
        { place: 'When not to rely on it', md: 'Where a single slow push would do harm, reserve the room beforehand.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-capacity-after', 'arr-q-copies', 'arr-q-amortized', 'arr-q-growth-add', 'arr-q-invalidate'] },
    fold('Dynamic arrays in full: reserving and the cost table', oldDynamic),
    fold('Amortised analysis: three proofs that doubling is O(1), and safe shrinking', oldAmortized),
  ],
}
