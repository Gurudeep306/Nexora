import type { Page } from '../../../types'
import { codeOf, fold } from './lessons1'
import { kadane as oldKadane, prefixSums, slidingWindow, twoD as oldTwoD, twoPointers } from './pages2'
import { indexAsHash as oldIndexAsHash } from './pages3'
import { prefixHashing, range2d } from './pages4'
import { kSum, waterProblems, windowCounting } from './pages5'
import { kadaneVariants, majorityVote as oldMajority, matrixTechniques } from './pages6'

/* Arrays, lesson format 2, lessons 7–10, the cheatsheet and the chapter test. */

/* ───────────────────────── 7. In-place tricks ───────────────────────── */

const firstMissingCode = codeOf(oldIndexAsHash, 'First missing positive')

export const indexAsHash: Page = {
  id: 'index-as-hash',
  title: 'In-place tricks',
  summary: 'When the values are 1 … n, the array can be its own hash table: send each value to its home index.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Six students hold numbered cards 1 to 6, standing in a random order. Each student can walk straight to the spot their card names. No list, no extra room needed: the positions themselves do the sorting.',
    },
    {
      t: 'why',
      problem: 'Six students should hold cards 1 to 6. One card is missing and another appears twice. Which ones?',
      first: 'For each number from 1 to n, search the whole row. Or tick numbers off on a second sheet.',
      hurts: 'Searching costs n × n looks. The second sheet needs as much extra memory as the data, and some problems forbid that.',
      idea: 'The row itself can be the sheet. Card v belongs in place v, so send each card **home**. Then a wrong card in a place tells you what is missing.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Home', md: 'The slot where a value belongs: value v at index v − 1.' },
        { term: 'Swap', md: 'Exchange the contents of two slots.' },
        { term: 'Hash', md: 'Working out a place from the value itself. Here the rule is simply v − 1.' },
        { term: 'O(1) space', md: 'Only a few extra variables, whatever the length.' },
      ],
    },
    { t: 'viz', algo: 'arr-coats', caption: 'The hook with the wrong coat names the missing one.' },
    {
      t: 'think',
      items: [
        { ask: 'What is special about these numbers?', md: 'They are 1 to n, and there are n places. So each number has a place of **its own**.' },
        { ask: 'What would a second sheet do for me?', md: 'A tick at place v means "v was seen". But the row itself already has a place v.' },
        { ask: 'How do I write into the row without losing data?', md: 'Swap. Coat 3 goes to hook 3, and what hung there comes into my hand.' },
        { ask: 'Does this ever end?', md: 'Yes. Each swap brings one coat home, and it never leaves again. So at most n − 1 swaps, even with a loop in a loop.' },
        { ask: 'How do I read the answer?', md: 'Walk once more. Where hook i does not hold i, number i is missing. This is **cyclic sort**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'arr-cyclic-sort',
      caption: 'Each swap sends one value to its home index, where it stays for good. Count the swaps.',
      ask: [{ at: 'look', nth: 2, q: 'arr-q-ask-cyclic' }],
    },
    {
      t: 'md',
      md: 'When the values are known to lie in **1 … n**, value v has a natural home: index v − 1. **Cyclic sort** swaps each value home until every slot holds the right one, in at most n − 1 swaps. Afterwards, any slot whose value is wrong reveals a missing or repeated number. The same idea finds the **first missing positive** in O(n) time and O(1) space.',
    },
    {
      t: 'steps',
      title: 'By hand: 3 1 4 2',
      items: [
        { title: 'Look at slot 0', md: 'It holds 3, whose home is slot 2. Swap them: `4 1 3 2`. Now 3 is home for good.' },
        { title: 'Slot 0 again', md: 'It holds 4, whose home is slot 3. Swap: `2 1 3 4`.' },
        { title: 'Slot 0 again', md: 'It holds 2, whose home is slot 1. Swap: `1 2 3 4`.' },
        { title: 'Walk on', md: 'Slots 1, 2 and 3 are right. Three swaps in all, because each swap brought at least one value home.' },
      ],
    },
    { t: 'viz', algo: 'arr-move-zeroes', caption: 'Another in-place trick: a write pointer keeps the non-zero values packed at the front.' },
    {
      t: 'idea',
      md: '**Values in 1 … n? Use the index as a hash: value v lives at index v − 1.**',
      points: ['Swap until the slot holds its own value, then move on', 'Each swap fixes one value for good, so O(n) in total', 'A read pointer and a write pointer remove or pack values in place'],
    },
    firstMissingCode,
    {
      t: 'examples',
      items: [
        {
          title: 'By sum',
          ask: 'Numbers 1 to 6, one is missing: 4 1 6 2 5. Find it without moving anything.',
          work: ['1 + 2 + … + 6 = 21.', '4 + 1 + 6 + 2 + 5 = 18.'],
          answer: '21 − 18 = 3',
        },
        {
          title: 'Zeros to the end',
          ask: '4 0 7 0 3. Move the zeros to the end, keep the order of the others, no second array.',
          work: ['A write position w = 0. Walk; each value that is not 0 goes to w, then w + 1.', '4 stays, 7 goes to 1, 3 goes to 2. Fill the rest with 0.'],
          answer: '4 7 3 0 0',
        },
        {
          title: 'Does it fit?',
          ask: 'Can the trick find a missing number among 10, 500 and 99,999?',
          work: ['The numbers are not 1 to n.', 'They have no place of their own in a row of 3.'],
          answer: 'no; use a set here',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Coats on numbered hooks', md: 'Each coat has its own hook. An empty hook shows at once who is missing.' },
        { place: 'Checking serial numbers', md: 'Numbers 1 to n should each occur once. Find the lost and the doubled one.' },
        { place: 'When it does not work', md: 'If the values are not in a small known range, there is no home for them. Use a hash table.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-ih-fmp-answer', 'arr-q-ih-fmp-range', 'arr-q-ih-infinite', 'arr-q-ih-xor', 'arr-q-ih-mark', 'arr-q-2p-order'] },
    fold('The index as a hash, in full: missing, duplicate and first missing positive', oldIndexAsHash, [firstMissingCode]),
  ],
}

/* ───────────────────────── 8. Kadane ───────────────────────── */

const kadaneCode = codeOf(oldKadane, 'Kadane with the subarray bounds')

export const kadane: Page = {
  id: 'kadane',
  title: 'Kadane’s algorithm',
  summary: 'The best sum of a contiguous stretch, in one pass: extend the run, or start again here.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'A shop’s daily profit for nine days: `−2 1 −3 4 −1 2 1 −5 4`. Which run of consecutive days earned the most? Checking every run takes $n^2$ sums. One pass is enough.',
    },
    {
      t: 'why',
      problem: 'A shop has a profit or a loss each day. The owner asks: which stretch of days in a row was our best time?',
      first: 'Add up every possible stretch and keep the largest sum.',
      hurts: 'Nine days have 45 stretches. A year has 66,795, and a lakh of values has 500 crore.',
      idea: 'Ask one question each day: does the past **help** me? If the sum up to yesterday is above zero, carry it on. If it is below zero, drop it and start fresh today.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Subarray', md: 'A stretch of neighbouring elements, with none left out.' },
        { term: 'cur', md: 'The best sum of a stretch that ends exactly today.' },
        { term: 'best', md: 'The largest `cur` seen on any day so far.' },
        { term: 'Extend or restart', md: 'The only choice each day: join today to the old stretch, or begin a new one with today.' },
      ],
    },
    { t: 'viz', algo: 'arr-shop-diary', caption: 'Each day the same question: is the past worth more than zero?' },
    {
      t: 'think',
      items: [
        { ask: 'What makes the slow way slow?', md: 'It adds the same days again and again. Days 2 to 5 and days 2 to 6 differ by one day only.' },
        { ask: 'Can I sort the stretches in a way that helps?', md: 'By their **last day**. Every stretch ends somewhere. So ask for each day: what is the best stretch that ends today?' },
        { ask: 'How do I get today’s answer from yesterday’s?', md: 'A stretch that ends today is today alone, or today joined to the best one that ended yesterday.' },
        { ask: 'When is joining worth it?', md: 'When yesterday’s best is above 0. A sum below 0 only pulls today down.' },
        { ask: 'Where is the final answer?', md: 'The best stretch ends on **some** day. So keep the largest of all daily answers. That is **Kadane’s algorithm**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'arr-kadane',
      caption: 'cur is the best sum of a run that ends right here. At each step: extend the run, or start a new one?',
      ask: [{ at: 'loop', nth: 3, q: 'arr-q-ask-kadane' }],
    },
    {
      t: 'md',
      md: 'Keep **cur**, the best sum of a subarray that **ends at the current index**. A new element either joins the run or starts a fresh one: `cur = max(a[i], cur + a[i])`. If the run so far is negative, it only drags you down, so drop it. Keep **best**, the largest cur ever seen.',
    },
    {
      t: 'steps',
      title: 'By hand: −2 1 −3 4 −1 2 1 −5 4',
      items: [
        { title: 'Day 1: −2', md: '`cur = −2`, `best = −2`.' },
        { title: 'Day 2: 1', md: 'The past is −2, which does not help. Start fresh: `cur = 1`, `best = 1`.' },
        { title: 'Day 3: −3', md: 'The past is +1, so carry it: `cur = −2`. `best` stays 1.' },
        { title: 'Days 4 to 7: 4 −1 2 1', md: 'Drop the −2 and start with 4. Then carry on: 4, 3, 5, 6. `best = 6`.' },
        { title: 'Days 8 and 9: −5 4', md: '`cur` is 1, then 5. The best stretch stays days 4 to 7, with a profit of 6.' },
      ],
    },
    {
      t: 'idea',
      md: '**cur = max(a[i], cur + a[i]); best = max(best, cur).** A negative run is never worth keeping.',
      points: ['Start both at a[0], so an all-negative array works', 'Record where each run starts to get the subarray itself', 'Products, circular arrays and one deletion are small changes of the same idea'],
    },
    kadaneCode,
    {
      t: 'examples',
      items: [
        {
          title: 'By hand',
          ask: '2 −3 4 −1 5. The best stretch?',
          work: ['cur: 2, −1, then drop: 4, 3, 8.', 'best: 2, 2, 4, 4, 8.'],
          answer: '8, from 4 −1 5',
        },
        {
          title: 'Only losses',
          ask: '−4 −2 −7. What should come out?',
          work: ['cur: −4, −2, −7. Each day starts afresh.', 'The largest is −2.'],
          answer: '−2: at least one day must be taken',
        },
        {
          title: 'Buy and sell once',
          ask: 'Prices 7 3 8 6 11. The best single trade?',
          work: ['Changes from day to day: −4, 5, −2, 5.', 'The best stretch of changes: 5 − 2 + 5.'],
          answer: '8: buy at 3, sell at 11',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Best buying and selling days', md: 'Write the daily price changes in a row. The best stretch is the best single trade.' },
        { place: 'Pictures', md: 'In two dimensions the same idea finds the brightest rectangle.' },
        { place: 'DNA', md: 'Give the letters of interest a plus and the others a minus. The best stretch is the region that is rich in them.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-kadane-meaning', 'arr-q-kadane-restart', 'arr-q-kadane-trace', 'arr-q-kadane-neg', 'arr-q-kv-product', 'arr-q-kv-circular'] },
    fold('Kadane in full: why it is correct', oldKadane, [kadaneCode]),
    fold('Kadane variants: products, circular arrays, one deletion, rectangles', kadaneVariants),
  ],
}

/* ───────────────────────── 9. Majority vote ───────────────────────── */

const majorityCode = codeOf(oldMajority, 'Majority (> n/2) and all elements > n/3')

export const majorityVote: Page = {
  id: 'majority-vote',
  title: 'Majority vote',
  summary: 'Boyer–Moore finds the value that fills more than half the array, in one pass and O(1) space.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'In a class vote, pair up any two students who voted differently and send both home. Repeat. If one choice had more than half the votes, who is left standing at the end?',
    },
    {
      t: 'why',
      problem: 'A lakh of votes come in one by one. You must say whether some candidate has more than half, and you have a scrap of paper with room for two numbers.',
      first: 'Keep a tally for every candidate.',
      hurts: 'There may be thousands of names, so the tally needs a lot of memory. A sort would need all the votes at once.',
      idea: 'Let votes **cancel**. Two different votes knock each other out. Someone with more than half cannot be knocked out completely, because all the others together are fewer.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Majority', md: 'More than half. In 7 votes that is at least 4; exactly half is not enough.' },
        { term: 'Candidate', md: 'The name on your scrap of paper: the only one that can still win.' },
        { term: 'Count', md: `How many of the candidate's votes are not cancelled yet.` },
        { term: 'Verify', md: 'Count the candidate once more at the end, since there may be no majority at all.' },
      ],
    },
    { t: 'viz', algo: 'arr-cancel', caption: 'Pairs of different votes leave. Try ABCAB, where nobody has more than half.' },
    {
      t: 'think',
      items: [
        { ask: 'What does "more than half" give me?', md: 'The winner has more votes than all others **together**. That is a strong fact, and a tally does not use it.' },
        { ask: 'What if I take away one vote for the winner and one for somebody else?', md: 'The winner still has more than half of the rest. So such pairs may be removed.' },
        { ask: 'And if both removed votes are for losers?', md: 'Even better for the winner. So **any** two different votes may go.' },
        { ask: 'What must I remember while I do that?', md: 'The votes not yet paired are all the same. So one name and one count are enough.' },
        { ask: 'Can I trust who is left?', md: 'Only if a majority exists. So count that name once more. This is **Boyer–Moore voting**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'arr-majority',
      caption: 'count is the candidate’s pile of votes. A different value cancels one vote; at zero, the next value takes over.',
      ask: [{ at: 'loop', q: 'arr-q-ask-majority' }],
    },
    {
      t: 'md',
      md: 'Each different value cancels one vote of the candidate. A value filling **more than half** the array has more votes than all the others together, so it cannot be cancelled out: it **survives**. But a survivor need not be a majority, so a second pass counts it. Two passes, $O(n)$ time, $O(1)$ space.',
    },
    {
      t: 'steps',
      title: 'By hand: votes A B A C A A B',
      items: [
        { title: 'A', md: 'Candidate A, count 1.' },
        { title: 'B', md: 'It differs, so one A is cancelled: count 0.' },
        { title: 'A, then C', md: 'The count is 0, so A becomes the candidate again, count 1. C cancels it: 0.' },
        { title: 'A, A, then B', md: 'A with 1, then 2, and B brings it down to 1. A is left.' },
        { title: 'Verify', md: 'Count the A votes: 4 of 7, and that is more than half. A wins.' },
      ],
    },
    {
      t: 'idea',
      md: '**Pair off different values and cancel them; a true majority always survives.** Then count once to confirm.',
      points: ['count = 0: the current value becomes the candidate', 'Same value: count + 1. Different: count − 1', 'More than n/3? Keep two candidates and two counts'],
    },
    majorityCode,
    {
      t: 'examples',
      items: [
        {
          title: 'By hand',
          ask: 'Votes: X Y X X Z. Name and count after each vote?',
          work: ['X 1, then Y cancels: 0.', 'X 1, X 2, then Z cancels one: X 1.', 'Check: X has 3 of 5.'],
          answer: 'X wins',
        },
        {
          title: 'No winner',
          ask: 'Votes: A B C. Who is left?',
          work: ['A 1, B cancels: 0, C 1.', 'Check: C has 1 of 3.'],
          answer: 'C is left but has no majority; the check matters',
        },
        {
          title: 'More than a third',
          ask: 'How many people can have more than n/3 of the votes?',
          work: ['Three of them would have more than n together.', 'So at most two.'],
          answer: 'two; keep two names and two counts',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Streams of data', md: 'Finding a value that fills most of a stream, with two variables and no storage.' },
        { place: 'Repeated copies', md: 'Several copies of a value disagree after an error. The one that most of them show is trusted.' },
        { place: 'Why verify', md: 'With votes A, B, C the scrap ends with C, who has one vote of three. Only the second count reveals that.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-majority-trace', 'arr-q-majority-verify', 'arr-q-mv-proof', 'arr-q-mv-false', 'arr-q-mv-how-many'] },
    fold('Majority vote in full, and its n/k generalisation', oldMajority, [majorityCode]),
  ],
}

/* ───────────────────────── 10. 2D arrays ───────────────────────── */

const matrixCode = codeOf(oldTwoD, 'Declaring a matrix and transposing it')

export const twoD: Page = {
  id: '2d-arrays',
  title: '2D arrays and matrices',
  summary: 'Rows and columns stored as one long row; walking a matrix in rows, columns, spirals and rotations.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'A cinema hall has rows A to H and seats 1 to 20. Your ticket says “row C, seat 7”. Memory has no rows, only one long line of slots. So where is your seat in that line?',
    },
    {
      t: 'why',
      problem: 'A cinema hall has rows and seats. A photo has lines and columns. A marks sheet has students and subjects. Memory has only one long line.',
      first: 'Keep a separate array for each row, each with its own name.',
      hurts: 'That is the old trouble again: a loop cannot walk over names. You want "row r, seat c" for any r and c.',
      idea: 'Write the rows one behind the other in the single line. To reach row r, jump over r full rows. Then walk c seats: **r × C + c**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Matrix', md: 'A table of numbers with R rows and C columns.' },
        { term: 'Cell (r, c)', md: 'The box in row r and column c, both counted from 0.' },
        { term: 'Row-major', md: 'Stored row after row. C, C++ and most languages with real 2D arrays do this.' },
        { term: 'Transpose', md: 'Rows become columns: cell (r, c) moves to (c, r).' },
      ],
    },
    { t: 'viz', algo: 'arr-cinema', caption: 'Choose a row and a seat, and see where they land in the line.' },
    {
      t: 'think',
      items: [
        { ask: 'I think in rows and columns. What does memory have?', md: 'One long line of numbered places. So I need a rule that gives each pair (r, c) one place of its own.' },
        { ask: 'What is the simplest order?', md: 'As I read a page: the first row from left to right, then the second.' },
        { ask: 'How many places lie before (r, c)?', md: 'All full rows above it, r of them with C cells each. Then c cells in its own row: **r · C + c**.' },
        { ask: 'Can I go back from the place to row and column?', md: 'Yes. Place p: the row is p ÷ C, and the column is the remainder.' },
        { ask: 'Does the order of my loops matter?', md: 'The results are the same. But walking along a row touches neighbours in memory, and that is faster.' },
      ],
    },
    { t: 'viz', algo: 'arr-row-major', caption: 'Row-major order: row 0 first, then row 1, and so on. Cell (r, c) sits at r × C + c.' },
    {
      t: 'viz',
      algo: 'arr-spiral',
      caption: 'Spiral order: four boundaries close in, one ring at a time.',
      ask: [{ at: 'loop', nth: 2, q: 'arr-q-ask-spiral' }],
    },
    {
      t: 'md',
      md: 'An R × C matrix is stored **row by row** in one block: cell (r, c) is at index $r \\cdot C + c$. So walking along a row reads neighbouring memory and is fast; walking down a column jumps C slots each step. For a spiral, keep four boundaries (top, bottom, left, right), print the outer ring, and pull each boundary in.',
    },
    {
      t: 'steps',
      title: 'By hand: row C, seat 7, in a hall with 20 seats a row',
      items: [
        { title: 'Count from 0', md: 'Row A is 0, B is 1, so C is 2. Seat 7 is number 6.' },
        { title: 'Jump over the full rows', md: 'Rows A and B come first: 2 × 20 = 40 seats.' },
        { title: 'Walk inside the row', md: '40 + 6 = 46.' },
        { title: 'Go back', md: '46 divided by 20 is 2, remainder 6. Row 2, column 6: row C, seat 7 again.' },
      ],
    },
    {
      t: 'idea',
      md: '**Cell (r, c) of an R × C matrix sits at r × C + c.** Loop rows outside and columns inside.',
      points: ['Spiral: four shrinking boundaries, check before each side', 'Rotate 90° clockwise: transpose, then reverse each row', 'Python: build rows with a list comprehension, never [[0] * C] * R'],
    },
    matrixCode,
    {
      t: 'examples',
      items: [
        {
          title: 'There and back',
          ask: 'C = 10 columns. Where is (3, 4)? Which cell is place 57?',
          work: ['3 · 10 + 4 = 34.', '57 ÷ 10 = 5, remainder 7.'],
          answer: 'place 34; cell (5, 7)',
        },
        {
          title: 'The diagonal',
          ask: 'A 5 × 5 board. Which cells lie on the main diagonal, and which on the other one?',
          work: ['Main: (0,0), (1,1), … so r = c.', 'Other: (0,4), (1,3), … so r + c = 4.'],
          answer: 'r = c, and r + c = n − 1',
        },
        {
          title: 'Neighbours',
          ask: 'Cell (0, 2) of a 4 × 4 board. Which cells touch it above, below, left, right?',
          work: ['Above would be row −1: outside.', 'Below (1, 2), left (0, 1), right (0, 3).'],
          answer: 'three neighbours; always check the border first',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Images', md: 'A pixel is a cell. Turning a photo by 90° is a transpose followed by reversed rows.' },
        { place: 'Game boards', md: 'Chess, Sudoku and Minesweeper are small matrices.' },
        { place: 'Spreadsheets', md: 'C7 means a column and a row, the same address in letters.' },
        { place: 'Maps', md: 'A map can be cut into square cells, each with a height or a road. Path finding runs on such a grid.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['arr-q-rowmajor', 'arr-q-spiral-order', 'arr-q-spiral-guard', 'arr-q-python-rows', 'arr-q-mt-rotate-trace', 'arr-q-mt-map'] },
    fold('2D arrays in full', oldTwoD, [matrixCode]),
    fold('Matrix techniques: rotation, spirals, zeroing and searching', matrixTechniques),
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'The chapter on one page: costs, patterns and the habits that prevent bugs.',
  minutes: 6,
  blocks: [
    { t: 'md', md: 'Everything from this chapter on one page. If a line looks unfamiliar, open its lesson again.' },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'Read or write a[i]', time: 'O(1)' },
        { op: 'Add or remove at the end (dynamic array)', time: 'O(1) amortised' },
        { op: 'Insert or delete at index k', time: 'O(n − k)' },
        { op: 'Search, unsorted', time: 'O(n)' },
        { op: 'Search, sorted (binary search)', time: 'O(log n)' },
        { op: 'Reverse, rotate', time: 'O(n)', space: 'O(1)' },
      ],
    },
    {
      t: 'complexity',
      title: 'If the problem says…',
      rows: [
        { op: 'total, maximum, count in one look', time: 'one pass, carry the answer' },
        { op: 'rotate or reverse without extra memory', time: 'three reversals' },
        { op: 'values are 1 … n, find missing or repeated', time: 'index as a hash, cyclic sort' },
        { op: 'remove or pack values in place', time: 'read and write pointers' },
        { op: 'best sum of a contiguous stretch', time: 'Kadane' },
        { op: 'a value appearing more than n/2 times', time: 'Boyer–Moore vote' },
        { op: 'walk a matrix in rings', time: 'four shrinking boundaries' },
      ],
    },
    {
      t: 'steps',
      title: 'Habits that prevent bugs',
      items: [
        { title: 'Half-open loops', md: '`for (i = 0; i < n; i++)`: the last index is n − 1.' },
        { title: 'Start from real values', md: 'Maximum from a[0], sum from 0, product from 1.' },
        { title: 'Use 64-bit sums', md: 'n × the largest value can overflow 32 bits.' },
        { title: 'Take k mod n', md: 'Before rotating, and guard the empty array.' },
        { title: 'Trace the tiny cases', md: 'n = 0, n = 1, all equal, all negative, already sorted.' },
      ],
    },
    {
      t: 'md',
      md: '**Pattern practice.** Prefix sums, two pointers and sliding windows each have their own chapter in Level 2: [Prefix sums](/courses/dsa/prefix-sums), [Two pointers](/courses/dsa/two-pointers) and [Sliding window](/courses/dsa/sliding-window). Learn them there. The short array versions are folded below for review, and their problems stay in this list.',
    },
    fold('Prefix sums', prefixSums),
    fold('Prefix sums with a hash map', prefixHashing),
    fold('Range sums and updates in 2D', range2d),
    fold('Two pointers', twoPointers),
    fold('Two sum, three sum and k-sum', kSum),
    fold('Trapping rain water', waterProblems),
    fold('Sliding window', slidingWindow),
    fold('Counting with a window', windowCounting),
    { t: 'check', title: 'Mixed review', ids: ['arr-q-ih-mismatch', 'arr-q-kv-rect', 'arr-q-mt-flat', 'arr-q-mv-trace', 'arr-q-ih-cyclic-trace'] },
  ],
}

/* ───────────────────────── Chapter test ───────────────────────── */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of this chapter, mixed. Work each one out on paper first. If you score under 16, reopen the lessons where you slipped.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'arr-q-cache-line-ints',
        'arr-q-stack-overflow',
        'arr-q-loop-count',
        'arr-q-leaders-trace',
        'arr-q-fill-insert',
        'arr-q-sentinel',
        'arr-q-bs-rounds',
        'arr-q-am-additive',
        'arr-q-am-resize-cost',
        'arr-q-ih-sum-overflow',
        'arr-q-ih-fill-fmp',
        'arr-q-dedupe-result',
        'arr-q-fill-kadane',
        'arr-q-kv-deletion',
        'arr-q-mv-sorted',
        'arr-q-rowmajor-col',
        'arr-q-transpose-shape',
        'arr-q-mt-staircase',
        'arr-q-mt-zero-naive',
        'arr-q-mt-ccw',
      ],
    },
  ],
}
