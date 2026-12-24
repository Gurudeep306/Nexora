import type { Page } from '../../../types'

/* Dynamic programming I, lessons 1–4: recursion to DP, states and transitions, memo or table, 1D DP. */

export const recursionToDp: Page = {
  id: 'recursion-to-dp',
  title: 'From recursion to DP',
  summary: 'Plain recursion repeats the same work exponentially often. Remember each answer once and it becomes linear.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Each Fibonacci number is the sum of the two before it: 1, 1, 2, 3, 5, 8, … A two-line function that says exactly this makes over 300 million calls to find the 40th. Why so many, when there are only about 40 different numbers to find?',
    },
    {
      t: 'why',
      title: 'Why this chapter exists',
      problem: 'Many questions break into smaller copies of themselves: the best route through the best shorter route, the 40th number through the 39th and 38th.',
      first: 'Write a function that calls itself on the smaller copies, and let the computer run.',
      hurts: 'The **same small question** is asked again and again, and is worked out from zero each time. The work roughly doubles with every one or two steps.',
      idea: 'Write each answer down the first time. When the question comes back, read the answer. This habit is called dynamic programming.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recursion', md: 'A function that calls itself on a smaller input, and stops at a base case.' },
        { term: 'Subproblem', md: 'A smaller copy of the same question.' },
        { term: 'Memo', md: 'A notebook for answers already worked out. Storing them this way is called memoisation.' },
        { term: 'Base case', md: 'The smallest input, whose answer is known without any work.' },
      ],
    },
    { t: 'viz', algo: 'dp1-passbook', caption: 'A shopkeeper wants the total sales every evening. Watch how much is read again without a notebook.' },
    {
      t: 'md',
      md: '**The road through this chapter.** First how to name the small questions and join their answers, and the two ways to fill the notebook. Then the classic shapes: one line, a grid, a bag with a limit, coins, and the longest rising run. Later chapters use the same four steps on harder shapes.',
    },
    {
      t: 'steps',
      title: 'Find fib(4) by hand',
      items: [
        { title: 'Ask for fib(4)', md: 'It needs fib(3) and fib(2).' },
        { title: 'Work out fib(3)', md: 'It needs fib(2) and fib(1). fib(2) = 1 + 0 = 1 and fib(1) = 1, so fib(3) = 2.' },
        { title: 'Now fib(2) is needed again', md: 'We worked it out a moment ago. Without a note we would do it all again.' },
        { title: 'Read the note', md: 'fib(2) = 1, so fib(4) = 2 + 1 = 3.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-fib-tree',
      caption: 'Faded calls redo work that some earlier call already finished.',
      ask: [{ at: 'add', nth: 1, q: 'dp1-q-fib-calls' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Where does the time go?', md: 'Look at the faded calls. fib(2) is worked out again in every branch that needs it.' },
        { ask: 'Can its answer change between two calls?', md: 'No. fib(2) is 1 today and tomorrow. The second working is pure waste.' },
        { ask: 'How many different questions are there?', md: 'For fib(40) only 41: fib(0) to fib(40). The 300 million calls are the same 41 questions.' },
        { ask: 'What if I could remember?', md: 'Before working, look in a notebook. After working, write the answer in it.' },
        { ask: 'So what is the method?', md: 'Keep the recursion and add the notebook. Solving each small question once is **dynamic programming**.' },
      ],
    },
    {
      t: 'md',
      md: 'The same **subproblem** (fib(2), fib(1), …) is solved again in every branch that needs it. The tree roughly doubles with each level, so the calls grow like 1.6ⁿ. Yet the answer of fib(k) never changes. Work it out once, write it down, and look it up every later time.',
    },
    {
      t: 'steps',
      title: 'fib(6) with a notebook',
      items: [
        { title: 'Write what is known', md: 'fib(0) = 0 and fib(1) = 1.' },
        { title: 'The first way down', md: 'fib(6) asks for 5, then 4, 3 and 2. Nothing is written yet.' },
        { title: 'The way back', md: 'fib(2) = 1, fib(3) = 2, fib(4) = 3, fib(5) = 5. Each is written once.' },
        { title: 'The last addition', md: 'fib(6) = fib(5) + fib(4) = 5 + 3 = 8. The second part was read, not worked out.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-fib-memo',
      caption: 'Before working, look in the memo. After working, write the answer there.',
      ask: [{ at: 'hit', nth: 1, q: 'dp1-q-memo-calls' }],
    },
    {
      t: 'idea',
      md: '**Dynamic programming = recursion + remembering.** It applies when a problem splits into smaller problems that **overlap** (the same ones come back) and whose best answers build the best answer (**optimal substructure**).',
      points: ['Overlapping subproblems: the same call repeats', 'Optimal substructure: answers combine', 'Each distinct subproblem is solved once'],
    },
    {
      t: 'code',
      title: 'Fibonacci with a memo',
      code: {
        cpp: `vector<long long> memo(n + 1, -1);
long long fib(int k) {
    if (memo[k] != -1) return memo[k];   // asked before: look it up
    if (k < 2) return memo[k] = k;
    return memo[k] = fib(k - 1) + fib(k - 2);
}`,
        java: `long[] memo; // filled with -1
long fib(int k) {
    if (memo[k] != -1) return memo[k];   // asked before: look it up
    if (k < 2) return memo[k] = k;
    return memo[k] = fib(k - 1) + fib(k - 2);
}`,
        python: `from functools import lru_cache

@lru_cache(maxsize=None)                 # the memo, built in
def fib(k):
    if k < 2:
        return k
    return fib(k - 1) + fib(k - 2)`,
        js: `const memo = new Map();
function fib(k) {
  if (memo.has(k)) return memo.get(k);   // asked before: look it up
  const v = k < 2 ? k : fib(k - 1) + fib(k - 2);
  memo.set(k, v);
  return v;
}`,
        c: `long long memo[100];   /* every slot -1 at first */
long long fib(int k) {
    if (memo[k] != -1) return memo[k];   /* asked before: look it up */
    if (k < 2) return memo[k] = k;
    return memo[k] = fib(k - 1) + fib(k - 2);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Memoisation only helps when calls **repeat**. Merge sort also recurses, but its halves never overlap, so a memo would store answers that are never asked for again. That is divide and conquer, not DP.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Road distances', ask: 'Neighbouring towns are 3, 4, 2 and 5 km apart. How far is town 2 from town 5?', work: ['Write down the distance of each town from town 1: 0, 3, 7, 9, 14.', 'Subtract two notes: 14 − 3. No road is added up again, for any pair of towns.'], answer: '11 km' },
        { title: 'Counting the calls', ask: 'Plain recursion for fib(4): how many calls, and how many different ones?', work: ['fib(0) and fib(1) take 1 call each.', 'fib(2) takes 1 + 1 + 1 = 3, fib(3) takes 1 + 3 + 1 = 5, fib(4) takes 1 + 5 + 3 = 9.', 'The different ones are fib(0) to fib(4).'], answer: '9 calls, 5 different' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Spell checkers', md: 'Comparing your word with a dictionary word fills a small table of answers. You meet it in DP II.' },
        { place: 'Route planning', md: 'The shortest way through a city is built from shortest ways to earlier junctions.' },
        { place: 'Biology', md: 'DNA strings are lined up and compared with DP tables.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-overlap', 'dp1-q-fib-growth', 'dp1-q-memo-cost', 'dp1-q-not-dp', 'dp1-q-memo-fill'] },
    {
      t: 'deeper',
      title: 'Why the plain recursion is exponential',
      blocks: [
        {
          t: 'md',
          md: 'Let C(n) be the calls made by fib(n). Then C(n) = 1 + C(n − 1) + C(n − 2), so C(n) grows at least as fast as fib(n) itself, which is about φⁿ / √5 with φ ≈ 1.618. fib(40) ≈ 10⁸, so over 10⁸ calls.\n\nWith a memo, each k from 0 to n is **computed** once and **looked up** at most once more (by fib(k + 2)). So there are at most 2n + 1 calls: O(n) time and O(n) memory.',
        },
        {
          t: 'md',
          md: '**DP in one sentence.** Define what a subproblem means, write how its answer comes from smaller ones, and make sure each one is solved once. The rest of this chapter is practice in finding that definition.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'fib(n), plain recursion', time: 'O(φⁿ) ≈ O(1.618ⁿ)', space: 'O(n) stack', note: 'same calls again and again' },
            { op: 'fib(n), with a memo', time: 'O(n)', space: 'O(n)', note: 'n + 1 values, each once' },
          ],
        },
      ],
    },
  ],
}

export const statesTransitions: Page = {
  id: 'states-transitions',
  title: 'States and transitions',
  summary: 'Name what one cell means, say how it comes from earlier cells, then fill them in order.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'You climb a staircase of n steps, 1 or 2 steps at a time. In how many different ways can you reach the top? Try n = 4 by hand before you scroll.',
    },
    {
      t: 'why',
      problem: 'You know that answers should be remembered. But which answers? A staircase, a game and a bag of items don\'t come with a label saying "this is the small question".',
      first: 'List every route up the stairs and count them.',
      hurts: '30 steps have over 13 lakh routes. Listing them is slow, and the list does not help you with 31 steps.',
      idea: 'Stand at the **end** and look back one move. Every route arrived from one of a few places. If those places know their count, you only have to add.',
    },
    {
      t: 'terms',
      items: [
        { term: 'State', md: 'One small question, described by a few numbers. Here: "how many ways to reach step i?"' },
        { term: 'Transition', md: 'The rule that builds one state\'s answer from smaller states.' },
        { term: 'Fill order', md: 'The order of working, chosen so that everything a state needs is ready.' },
        { term: 'dp[i], ways[i], best[i]', md: 'The box in the table that holds the answer of state i.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-stair-routes',
      caption: 'First the full list. Then watch what happens when we look only at the last move.',
    },
    {
      t: 'md',
      md: 'The list has a pattern: every route ends with a 1 or a 2. Build the answers from that, without a list.',
    },
    {
      t: 'steps',
      title: 'The first few stairs, by hand',
      items: [
        { title: '1 step', md: 'Only one way: 1.' },
        { title: '2 steps', md: 'Two ways: 1 + 1, or one move of 2.' },
        { title: '3 steps: look back one move', md: 'You came from step 2 with a move of 1, or from step 1 with a move of 2. Nothing else is possible.' },
        { title: 'Add the two groups', md: 'Step 2 has 2 ways and step 1 has 1 way, so step 3 has 3. No route was listed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-stairs',
      caption: 'Each cell adds the two cells before it: the last move was 1 step or 2 steps.',
      ask: [{ at: 'fill', nth: 3, q: 'dp1-q-stairs-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What is hard about counting the routes?', md: 'They branch at every step. From the front, I never see a clear group.' },
        { ask: 'What if I look from the end?', md: 'Every route to stair 4 made a last move, and there are only two kinds: 1 or 2.' },
        { ask: 'What do the routes in one group share?', md: 'They all stood on the same stair just before. So the group is as large as the count of that stair.' },
        { ask: 'What must I know, then?', md: 'One number per stair. That is the **state**. Adding two earlier ones is the **transition**.' },
        { ask: 'So what is the method?', md: 'Name the small question, look at the last move, start from the smallest. These are the steps of every **DP**.' },
      ],
    },
    {
      t: 'md',
      md: 'Every DP solution answers four questions. **State**: what does one cell mean? Here ways[i] = ways to stand on step i. **Transition**: how does it come from smaller states? Look at the **last move**. **Base**: which cells are known? ways[0] = ways[1] = 1. **Answer**: which cell is asked for? ways[n].',
    },
    {
      t: 'idea',
      md: '**Think about the last move.** Split all ways to reach a state by their final step. Each group is a smaller state you already know.',
      points: ['State: what one cell means', 'Transition: built from the last move', 'Base cases, then the order to fill'],
    },
    {
      t: 'md',
      md: 'When cells hold **costs**, the transition takes a **minimum** instead of a sum. Each step now has a price, paid when you leave it. The cheapest way onto step i came from step i − 1 or from step i − 2, whichever is cheaper.',
    },
    {
      t: 'steps',
      title: 'Prices 1, 5 and 2 for leaving steps 0, 1 and 2',
      items: [
        { title: 'Steps 0 and 1', md: 'You may start on either, so standing there costs 0.' },
        { title: 'Step 2', md: 'From step 1 you pay 5, from step 0 you pay 1. Keep 1.' },
        { title: 'The top', md: 'From step 2: 1 + 2 = 3. From step 1: 0 + 5 = 5. Keep 3.' },
        { title: 'Same picture, other verb', md: 'For counting we added the two groups. For the cheapest we keep the smaller.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-min-cost',
      caption: 'Two ways in, keep the cheaper. At the end, walk back along the cheaper choices.',
      ask: [{ at: 'pick', nth: 2, q: 'dp1-q-mincost-next' }],
    },
    {
      t: 'code',
      title: 'Count and minimise',
      code: {
        cpp: `ways[0] = ways[1] = 1;
for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (int i = 2; i <= n; i++)
    best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);`,
        java: `ways[0] = ways[1] = 1;
for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (int i = 2; i <= n; i++)
    best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);`,
        python: `ways[0] = ways[1] = 1
for i in range(2, n + 1):
    ways[i] = ways[i - 1] + ways[i - 2]

best[0] = best[1] = 0
for i in range(2, n + 1):
    best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2])`,
        js: `ways[0] = ways[1] = 1;
for (let i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (let i = 2; i <= n; i++)
  best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);`,
        c: `ways[0] = ways[1] = 1;
for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (int i = 2; i <= n; i++) {
    int a = best[i - 1] + cost[i - 1], b = best[i - 2] + cost[i - 2];
    best[i] = a < b ? a : b;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Write the meaning of the state in one sentence before coding. Most wrong DPs come from a state that means two things, like "cost to reach i" in one line and "cost including step i" in another.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Paving a path', ask: 'A path is 2 wide and 4 long. Tiles are 2 × 1. In how many ways can you pave it?', work: ['Look at the end. Either one tile stands there, and length 3 is left, or two tiles lie there, and length 2 is left.', 'Length 1 has 1 way, length 2 has 2.', 'Length 3: 2 + 1 = 3. Length 4: 3 + 2 = 5.'], answer: '5' },
        { title: 'Bus passes', ask: 'A pass for one day costs ₹4, for two days ₹6. What is the cheapest way to cover 3 days?', work: ['1 day: 4. 2 days: the smaller of 4 + 4 and 6, so 6.', '3 days: last pass for one day gives 6 + 4 = 10, last pass for two days gives 4 + 6 = 10.'], answer: '₹10' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Counting tilings', md: 'How many ways can a 2-wide path be paved with 2 × 1 tiles? The last tile stands or lies: the staircase again.' },
        { place: 'Text messages', md: 'How many ways can a run of digits be split into codes? Look at the last code.' },
        { place: 'Cheapest climb', md: 'Any journey made of short stages, each with its own price, is the cost version.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-state-def', 'dp1-q-stairs3', 'dp1-q-sum-or-min', 'dp1-q-dp-parts', 'dp1-q-mincost-route'] },
    {
      t: 'deeper',
      title: 'Turning a story into a recurrence',
      blocks: [
        {
          t: 'md',
          md: 'A recurrence is a promise: "if every smaller state is right, this one is right too". For counting, the groups split by the last move must be **disjoint** (no way is counted twice) and **complete** (every way is in some group). Paths ending with a 1-step and paths ending with a 2-step are clearly disjoint, so their counts add.\n\nFor minimum cost, every way in is tried, so the minimum over them is the true minimum, as long as each smaller state is itself optimal: that is optimal substructure.',
        },
        {
          t: 'md',
          md: '**Variants.** With steps of size 1, 2 or 3, add three cells. With a set S of allowed steps, ways[i] = Σ ways[i − s] for s in S. With broken steps, force those cells to 0. All are the same idea: name the state, split by the last move.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Climbing stairs', time: 'O(n)', space: 'O(n), or O(1) with two variables', note: 'ways grow like Fibonacci' },
            { op: 'Steps from a set S', time: 'O(n · |S|)', space: 'O(n)', note: 'one term per allowed step' },
          ],
        },
      ],
    },
  ],
}

export const memoVsTable: Page = {
  id: 'memo-vs-table',
  title: 'Memo or table',
  summary: 'Top-down recursion with a memo and a bottom-up loop compute the same cells; choose by order, stack depth and memory.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'There are two ways to fill a DP. Start at the question and recurse, remembering answers (**top-down**). Or start at the base cases and loop upward (**bottom-up**). Here are both on one problem: climb n steps taking 1, 2 or 3 at a time.',
    },
    {
      t: 'why',
      problem: 'The rule is ready: each state is built from smaller ones. Now a program has to visit the states in **some** order. There are two natural ones.',
      first: 'Use the recursion you already have, and add a notebook.',
      hurts: 'For 100,000 stairs, that is 100,000 calls waiting on top of each other. Many languages give up long before that.',
      idea: 'The notebook is what matters, not the calls. You can also fill it with a **plain loop**, smallest question first. Then nothing has to wait.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Top-down', md: 'Start from the big question, ask the smaller ones, and remember their answers.' },
        { term: 'Bottom-up', md: 'Start from the smallest questions and loop upward to the big one.' },
        { term: 'Call stack', md: 'The pile of function calls that are waiting for an answer. It has limited room.' },
        { term: 'Rolling', md: 'Keeping only the last few answers, and letting the older ones go.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-homework',
      caption: 'Count the exercises done in each way, and watch how many are open at once.',
    },
    {
      t: 'md',
      md: 'Both ways are correct. Say in words what each one is good at.',
    },
    {
      t: 'steps',
      title: 'The same homework, two ways',
      items: [
        { title: 'Top-down', md: 'You open exercise 5. It uses the result of 4, and 4 uses 3. You go down to 1, then come back up, noting each result.' },
        { title: 'Bottom-up', md: 'You do 1, 2, 3, 4 and 5 in order. When you reach 5, everything it needs is on the page.' },
        { title: 'Compare the pages', md: 'The same five results are written on both. Only the order of working was different.' },
        { title: 'When top-down does less', md: 'If exercise 5 needs only 3 and 1, top-down never opens 2 and 4. Bottom-up does them all.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-topdown',
      caption: 'The stack grows down to the base case; the memo fills on the way back.',
      ask: [{ at: 'hit', nth: 1, q: 'dp1-q-topdown-next' }],
    },
    {
      t: 'viz',
      algo: 'dp1-bottomup',
      caption: 'The same cells, filled left to right by a loop. No calls, no stack.',
      ask: [{ at: 'add', nth: 6, q: 'dp1-q-bottomup-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do both ways have in common?', md: 'The same small questions and the same rule. Only the order differs.' },
        { ask: 'What does going from the top cost?', md: 'Every open question waits. With 100,000 stairs, 100,000 calls wait on top of each other.' },
        { ask: 'What does going from the bottom need?', md: 'An order in which everything needed is already done. For stairs it is simply 0, 1, 2, 3.' },
        { ask: 'Do I need the whole page?', md: 'Look at what the next cell reads. For stairs it is only the last few, so the rest can be forgotten.' },
        { ask: 'So what is the method?', md: 'Write the rule first. Then choose: a **memo** if few states are needed, a **table** if all are, and drop what is never read again.' },
      ],
    },
    {
      t: 'md',
      md: '**Top-down** is easy to write from the recurrence and only visits states it needs, but deep recursion can overflow the stack. **Bottom-up** needs a fill order where inputs come first, but it is fast and lets you **drop old rows**. Stairs only reads the last few cells, so a few variables replace the whole table.',
    },
    {
      t: 'steps',
      title: 'Moves of 1, 2 or 3: keep only three numbers',
      items: [
        { title: 'Begin', md: 'Stairs 0, 1 and 2 have 1, 1 and 2 ways.' },
        { title: 'Stair 3', md: '1 + 1 + 2 = 4. Forget the oldest. Keep 1, 2, 4.' },
        { title: 'Stair 4', md: '1 + 2 + 4 = 7. Keep 2, 4, 7.' },
        { title: 'Stair 5', md: '2 + 4 + 7 = 13. Three numbers were enough, and they would be enough for a million stairs.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-rolling',
      caption: 'Only two values are kept. Everything older is never read again.',
      ask: [{ at: 'slide', nth: 2, q: 'dp1-q-rolling-next' }],
    },
    {
      t: 'idea',
      md: '**Same states, two orders.** Top-down asks, bottom-up builds. Bottom-up can keep only the cells the next step still reads.',
      points: ['Top-down: recursion + memo, lazy', 'Bottom-up: loop in dependency order', 'Rolling: keep only what is still needed'],
    },
    {
      t: 'code',
      title: 'Bottom-up with three variables',
      code: {
        cpp: `long long a = 0, b = 0, c = 1;            // ways[k-3], ways[k-2], ways[k-1] for k = 1
for (int k = 1; k <= n; k++) {
    long long next = a + b + c;
    a = b; b = c; c = next;
}
return c;                                   // ways[n]`,
        java: `long a = 0, b = 0, c = 1;                 // ways[k-3], ways[k-2], ways[k-1] for k = 1
for (int k = 1; k <= n; k++) {
    long next = a + b + c;
    a = b; b = c; c = next;
}
return c;                                   // ways[n]`,
        python: `a, b, c = 0, 0, 1                          # ways[k-3], ways[k-2], ways[k-1] for k = 1
for _ in range(n):
    a, b, c = b, c, a + b + c
return c                                    # ways[n]`,
        js: `let a = 0, b = 0, c = 1;                   // ways[k-3], ways[k-2], ways[k-1] for k = 1
for (let k = 1; k <= n; k++) [a, b, c] = [b, c, a + b + c];
return c;                                   // ways[n]`,
        c: `long long a = 0, b = 0, c = 1;            /* ways[k-3], ways[k-2], ways[k-1] for k = 1 */
for (int k = 1; k <= n; k++) {
    long long next = a + b + c;
    a = b; b = c; c = next;
}
return c;                                   /* ways[n] */`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'In Python, recursion stops near depth 1000. For n = 10⁵ use bottom-up, or raise the limit and run in a thread with a bigger stack. In C++ and Java, deep recursion can also crash: prefer loops for long chains.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Half each time', ask: 'The answer for n needs only the answer for n ÷ 2, rounded down, until 1. For n = 100, how many answers does each way work out?', work: ['From the top: 100, 50, 25, 12, 6, 3, 1.', 'From the bottom, every number from 1 to 100.'], answer: '7 against 100' },
        { title: 'How much to remember', ask: 'Each new cell reads the cell 1 back and the cell 5 back. How many old cells must a loop keep?', work: ['The oldest one it still reads is 5 back.', 'The cells between will be read later, so they must stay too.'], answer: '5' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Build tools', md: 'A tool like `make` starts from the file you asked for and builds only what it depends on: top-down.' },
        { place: 'Running totals', md: 'A column of a spreadsheet, each cell using the one above it, is bottom-up.' },
        { place: 'Small devices', md: 'Rolling variables let a table of a million cells fit in a few bytes.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-order-rule', 'dp1-q-topdown-lazy', 'dp1-q-rolling-when', 'dp1-q-memo-vs-table-match', 'dp1-q-stack-depth'] },
    {
      t: 'deeper',
      title: 'The dependency graph',
      blocks: [
        {
          t: 'md',
          md: 'Draw one node per state and an arrow from each state to the states it reads. A DP works only if this graph has **no cycle**: then some order puts every state after its inputs (a topological order). Top-down finds that order automatically through recursion; bottom-up writes it as loops.\n\nIf the graph has a cycle (state A needs B and B needs A), plain DP fails: you need shortest paths or another idea.',
        },
        {
          t: 'md',
          md: '**When top-down wins.** If only a few states are reachable from the question (sparse), top-down skips the rest. Example: f(n) = f(n / 2) + f(n / 3) for n up to 10¹⁸ touches only a few thousand states, and a table of size n is impossible. Use a hash map as the memo.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Top-down (memo)', time: 'O(states × work per state)', space: 'memo + recursion depth', note: 'only reachable states' },
            { op: 'Bottom-up (table)', time: 'O(states × work per state)', space: 'table, often reducible', note: 'needs a fill order' },
          ],
        },
      ],
    },
  ],
}

export const oneDDp: Page = {
  id: 'one-d-dp',
  title: '1D DP',
  summary: 'House robber, decode ways and frog jumps: one index, a few earlier states, one line of recurrence.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'A shop sells one advertising slot per day, and each day has its own offer. The rule: no two days in a row. The puzzle is famous as the **house robber**: a row of houses holds money, and you may never rob two neighbours. Which ones give the most?',
    },
    {
      t: 'why',
      problem: 'Items stand in a line. At each one you make a small decision, and that decision limits the **next** one.',
      first: 'Take the richest house first, then the next richest that is allowed.',
      hurts: 'With 4 7 5, taking 7 blocks both 4 and 5, which are worth more together. Trying every plan instead means 2 choices per house: 40 houses give over a lakh crore plans.',
      idea: 'Walk along the line and keep only the best total so far. At each house just two things can happen: **skip it or take it**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Take or skip', md: 'The two options at an item. Taking it closes its neighbour.' },
        { term: '1D DP', md: 'A DP whose state is a single position in a line.' },
        { term: 'Look back', md: 'How many earlier states the rule reads: one, two, or the last k.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-best-offer',
      caption: 'The largest offer looks like a sure thing. Watch what it blocks.',
    },
    {
      t: 'md',
      md: 'So a day cannot be judged by its own value. Go through the days in order instead.',
    },
    {
      t: 'steps',
      title: 'Three houses with 5, 1 and 4',
      items: [
        { title: 'House 1', md: 'The best is 5.' },
        { title: 'House 2', md: 'Skip it and keep 5, or take it for 1 alone. Keep 5.' },
        { title: 'House 3, if we skip it', md: 'The best stays 5.' },
        { title: 'House 3, if we take it', md: 'House 2 must be left. Add 4 to the best up to house 1: 5 + 4 = 9.' },
        { title: 'Choose', md: '9 is better. We never listed all the plans.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-robber',
      caption: 'House i is skipped (keep the best so far) or taken (add it to the best from two back).',
      ask: [{ at: 'pick', nth: 2, q: 'dp1-q-robber-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why did "best offer first" fail?', md: 'A 9 blocked a 7 and an 8. The cost of a choice is what it blocks.' },
        { ask: 'Can I decide one house at a time?', md: 'Yes, if I walk along the row. For the last house there are two cases: rob it or not.' },
        { ask: 'What if I skip it?', md: 'Then the answer is the best of the houses before it.' },
        { ask: 'What if I rob it?', md: 'Then its neighbour is out, and I add its money to the best up to two houses back.' },
        { ask: 'So what is the method?', md: 'Keep the best for each front part of the row, and take the larger of the two cases. That is a **1D DP** with take or skip.' },
      ],
    },
    {
      t: 'md',
      md: 'The decision about house i only depends on the best answers for the first i − 1 and i − 2 houses. That is a **1D DP**: one index, a choice at each position, and a few earlier cells. The same shape counts the ways to read a digit string as letters (A = 1 … Z = 26): the last piece is one digit or two.',
    },
    {
      t: 'steps',
      title: 'How many messages can 1 2 2 mean? (A = 1 … Z = 26)',
      items: [
        { title: 'Just 1', md: 'Only A: 1 way.' },
        { title: '1 2', md: 'A B, or the pair 12 = L: 2 ways.' },
        { title: '1 2 2, last letter is 2', md: 'Any reading of "1 2" and then B: 2 ways.' },
        { title: '1 2 2, last letter is 22', md: '22 = V is allowed. Before it stands only "1": 1 way. Total 3.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-decode',
      caption: 'Each state adds the state one back (one-digit letter) and two back (two-digit letter).',
      ask: [{ at: 'two', nth: 1, q: 'dp1-q-decode-next' }],
    },
    {
      t: 'md',
      md: 'Sometimes a state looks further back. A frog may jump up to k stones ahead, paying the height difference. The cheapest way onto stone j is the best of the last k stones plus the jump.',
    },
    {
      t: 'viz',
      algo: 'dp1-frog',
      caption: 'The shaded window is every stone that can jump here.',
      ask: [{ at: 'keep', nth: 3, q: 'dp1-q-frog-final' }],
    },
    {
      t: 'idea',
      md: '**One index, one choice.** dp[i] summarises the first i elements. The choice at i (take or skip, one digit or two, which jump) picks which earlier cells to combine.',
      points: ['Take/skip: max(dp[i − 1], dp[i − 2] + a[i])', 'Count pieces: dp[i − 1] + dp[i − 2] when valid', 'Look back k: O(n · k)'],
    },
    {
      t: 'code',
      title: 'House robber in O(1) memory',
      code: {
        cpp: `long long skip2 = 0, prev = 0;               // best for i - 2 and i - 1 houses
for (int x : money) {
    long long cur = max(prev, skip2 + x);
    skip2 = prev; prev = cur;
}
return prev;`,
        java: `long skip2 = 0, prev = 0;                    // best for i - 2 and i - 1 houses
for (int x : money) {
    long cur = Math.max(prev, skip2 + x);
    skip2 = prev; prev = cur;
}
return prev;`,
        python: `skip2 = prev = 0                             # best for i - 2 and i - 1 houses
for x in money:
    skip2, prev = prev, max(prev, skip2 + x)
return prev`,
        js: `let skip2 = 0, prev = 0;                     // best for i - 2 and i - 1 houses
for (const x of money) [skip2, prev] = [prev, Math.max(prev, skip2 + x)];
return prev;`,
        c: `long long skip2 = 0, prev = 0;               /* best for i - 2 and i - 1 houses */
for (int i = 0; i < n; i++) {
    long long cur = prev > skip2 + money[i] ? prev : skip2 + money[i];
    skip2 = prev; prev = cur;
}
return prev;`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'In decode ways, "0" alone is not a letter and "06" is not 6. Check that a one-digit piece is not 0 and a two-digit piece is from 10 to 26.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Extra shifts', ask: 'Shifts pay 3, 8, 6, 1 and 9. You may not work two days in a row. What is the most you can earn?', work: ['Best after each day: 3, then 8.', 'Day 3: 3 + 6 = 9 beats 8. Day 4: 8 + 1 = 9 ties with 9.', 'Day 5: 9 + 9 = 18 beats 9. The days are 1, 3 and 5.'], answer: '18' },
        { title: 'Houses in a circle', ask: 'Houses 5, 1, 4 and 6 stand in a circle, so the first and the last are neighbours. What is the most?', work: ['They cannot both be robbed. So solve two rows and keep the better.', 'Without the last: 5, 1, 4 gives 9. Without the first: 1, 4, 6 gives 7.'], answer: '9' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Bookings with a gap', md: 'A room that needs a cleaning day after each booking is the robber problem.' },
        { place: 'Codes without spaces', md: 'Reading a run of digits as letters, one piece at a time.' },
        { place: 'Stepping stones', md: 'Any path along a line where each hop has a cost and a longest length.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-robber-greedy', 'dp1-q-robber-circle', 'dp1-q-decode-zero', 'dp1-q-frog-cost', 'dp1-q-1d-match'] },
    {
      t: 'deeper',
      title: 'Variations interviewers ask',
      blocks: [
        {
          t: 'md',
          md: '**Houses in a circle.** The first and last are neighbours. Solve the line twice: once without the last house, once without the first, and take the better.\n\n**Maximum subarray as DP.** best[i] = largest sum of a subarray ending at i = a[i] + max(0, best[i − 1]). That is Kadane\'s algorithm.\n\n**Delete and earn.** Picking value v removes all v − 1 and v + 1. Group equal values into totals by value; then it is house robber over the values.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'House robber', time: 'O(n)', space: 'O(1)', note: 'two variables' },
            { op: 'Decode ways', time: 'O(n)', space: 'O(1)', note: 'two variables' },
            { op: 'Frog with k jumps', time: 'O(n · k)', space: 'O(n)', note: 'a monotone deque makes min-windows O(n)' },
          ],
        },
      ],
    },
  ],
}
