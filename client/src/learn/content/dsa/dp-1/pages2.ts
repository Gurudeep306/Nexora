import type { Page } from '../../../types'

/* Dynamic programming I, lessons 5–8 plus the cheatsheet and the chapter test. */

export const gridPaths: Page = {
  id: 'grid-paths',
  title: 'Grid paths',
  summary: 'Two-dimensional states: count paths, route around walls and find the cheapest walk, all from the cell above and the cell on the left.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'A robot starts in the top-left corner of a 3 × 4 grid and may only move right or down. How many different routes reach the bottom-right corner?',
    },
    {
      t: 'why',
      problem: 'So far each state was one position in a line. A robot on a floor, or a cell in a table, needs **two** numbers: which row and which column.',
      first: 'Draw every route from corner to corner and count them.',
      hurts: 'A 10 × 10 grid has 48,620 routes. A 20 × 20 grid has over 3,500 crore.',
      idea: 'Ask each square a small question: how could the robot have **got here**? Only from above or from the left. If those two know their counts, add them.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Cell (r, c)', md: 'The square in row r and column c, both counted from 0.' },
        { term: 'Obstacle', md: 'A cell the robot may not enter.' },
        { term: 'Reading order', md: 'Row by row, left to right, the way you read a page.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-robot-routes',
      caption: 'Six routes for a tiny floor. At the end, look at the two squares before the corner.',
    },
    {
      t: 'md',
      md: 'The corner only needed two numbers. Every other square can work the same way.',
    },
    {
      t: 'steps',
      title: 'A 2 × 3 floor, by hand',
      items: [
        { title: 'The top row', md: 'Only one way to reach each square: keep going right. 1 1 1.' },
        { title: 'The square under the start', md: 'Only from above: 1.' },
        { title: 'The next one', md: 'From above 1, from the left 1. Together 2.' },
        { title: 'The corner', md: 'From above 1, from the left 2. Together 3 routes.' },
        { title: 'Check by drawing', md: 'Down first, down in the middle, or down at the end. Yes, 3.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-grid-paths',
      caption: 'Every cell is reached from above or from the left, so it adds those two cells.',
      ask: [{ at: 'fill', nth: 3, q: 'dp1-q-grid-corner' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What makes drawing routes hopeless?', md: 'A 20 × 20 floor has over 3,500 crore of them. But it has only 400 squares.' },
        { ask: 'Can I count per square instead?', md: 'Yes, if I know for each square how many routes reach it.' },
        { ask: 'How did the robot get here?', md: 'Its last move was right or down. So it came from the left or from above, and nowhere else.' },
        { ask: 'In which order do I fill the squares?', md: 'Row by row, the way I read. Then both of those squares are always ready.' },
        { ask: 'So what is the method?', md: 'Each square is the sum of the one above and the one on the left. This is a **grid DP**.' },
      ],
    },
    {
      t: 'md',
      md: 'Now the state has **two** indices: paths[r][c]. The last move into (r, c) was down from (r − 1, c) or right from (r, c − 1). Filling row by row, left to right, guarantees both are ready. A blocked cell simply holds 0, and its zero flows into its neighbours.',
    },
    {
      t: 'viz',
      algo: 'dp1-grid-obstacles',
      caption: 'A wall contributes nothing, so routes bend around it.',
      ask: [{ at: 'wall', nth: 1, q: 'dp1-q-obstacle-corner' }],
    },
    {
      t: 'md',
      md: 'Swap "count" for "cheapest" and the same grid finds the minimum-cost walk: each cell pays its own cost plus the cheaper of above and left. Walking back from the corner along the cheaper neighbour rebuilds the route.',
    },
    {
      t: 'steps',
      title: 'Prices on the floor: 1 4 in the first row, 2 3 in the second',
      items: [
        { title: 'The start', md: 'It costs 1.' },
        { title: 'Right of it', md: 'Only from the left: 1 + 4 = 5.' },
        { title: 'Below the start', md: 'Only from above: 1 + 2 = 3.' },
        { title: 'The corner', md: 'From above it would be 5 + 3, from the left 3 + 3. Keep 6: down, then right.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-min-path',
      caption: 'Each cell = its own cost + the cheaper way in.',
      ask: [{ at: 'fill', nth: 4, q: 'dp1-q-minpath-next' }],
    },
    {
      t: 'idea',
      md: '**Grid DP fills in reading order.** When moves go only right and down, the cell above and the cell on the left are always done before the current cell.',
      points: ['Count: above + left', 'Wall: forced to 0', 'Cheapest: cost + min(above, left)'],
    },
    {
      t: 'code',
      title: 'Cheapest path, one row of memory',
      code: {
        cpp: `vector<long long> row(C, LLONG_MAX);
row[0] = 0;
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        long long left = c ? row[c - 1] : LLONG_MAX;   // row[c] still holds "above"
        row[c] = cost[r][c] + min(row[c], left);
    }
return row[C - 1];`,
        java: `long[] row = new long[C];
Arrays.fill(row, Long.MAX_VALUE);
row[0] = 0;
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        long left = c > 0 ? row[c - 1] : Long.MAX_VALUE;   // row[c] still holds "above"
        row[c] = cost[r][c] + Math.min(row[c], left);
    }
return row[C - 1];`,
        python: `INF = float('inf')
row = [0] + [INF] * (C - 1)
for r in range(R):
    for c in range(C):
        left = row[c - 1] if c else INF      # row[c] still holds "above"
        row[c] = cost[r][c] + min(row[c], left)
return row[C - 1]`,
        js: `const row = [0, ...new Array(C - 1).fill(Infinity)];
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++) {
    const left = c ? row[c - 1] : Infinity;   // row[c] still holds "above"
    row[c] = cost[r][c] + Math.min(row[c], left);
  }
return row[C - 1];`,
        c: `long long row[64];
for (int c = 0; c < C; c++) row[c] = LLONG_MAX;
row[0] = 0;
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        long long left = c ? row[c - 1] : LLONG_MAX;   /* row[c] still holds "above" */
        long long m = row[c] < left ? row[c] : left;
        row[c] = cost[r][c] + m;
    }
return row[C - 1];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'A wall in the first row or column blocks everything after it in that row or column. Do not set the whole first row to 1 blindly: build it with the same rule (from the left only).',
    },
    {
      t: 'examples',
      items: [
        { title: 'A table in the middle', ask: 'A 3 × 3 room has a table on the middle square. How many routes lead from corner to corner, right and down only?', work: ['The first row and column are 1 1 1. The middle square is 0.', 'The square right of the table: 1 from above + 0. The one below it: 0 + 1.', 'The corner: 1 + 1.'], answer: '2' },
        { title: 'Cheapest walk', ask: 'Prices are 1 2 5 in the first row and 3 1 1 in the second. What does the cheapest walk cost?', work: ['First row, adding up: 1, 3, 8.', 'Second row: 1 + 3 = 4, then 1 + 3 = 4, then 1 + 4 = 5.'], answer: '5' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Warehouse robots', md: 'Counting or pricing routes across a floor with blocked cells.' },
        { place: 'Resizing photos', md: 'Seam carving removes the path of pixels that matters least, found with a grid DP like the cheapest walk.' },
        { place: 'Costs on a map', md: 'The cheapest way across land when each square has its own price and you never turn back.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-grid-formula', 'dp1-q-grid-binom', 'dp1-q-grid-wall-first', 'dp1-q-grid-order', 'dp1-q-grid-memory'] },
    {
      t: 'deeper',
      title: 'Counting with a formula, and harder grids',
      blocks: [
        {
          t: 'md',
          md: 'Without walls, every route from (0, 0) to (R − 1, C − 1) is a word of R − 1 "down" and C − 1 "right" moves in some order. So there are C(R + C − 2, R − 1) routes: for 3 × 4, C(5, 2) = 10. The DP table is Pascal\'s triangle turned on its side.\n\nWith walls the formula breaks, but the DP does not care. If moves may also go up or left, the state graph has cycles and the DP order no longer exists: cheapest paths then need Dijkstra (graphs chapter).',
        },
        {
          t: 'md',
          md: '**Two walkers at once** (collect the most cherries going down and back) uses state (step, r1, r2): both walkers move together, so c1 and c2 follow from the step. That is a 3D DP with the same "fill in order" idea.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Count / cheapest path', time: 'O(R · C)', space: 'O(C) with one row', note: 'row[c] holds "above" until overwritten' },
            { op: 'No walls, formula', time: 'O(R + C)', space: 'O(1)', note: 'binomial coefficient' },
          ],
        },
      ],
    },
  ],
}

export const knapsack01: Page = {
  id: 'knapsack-01',
  title: '0/1 knapsack',
  summary: 'Each item is taken once or not at all. A table over (items, capacity), the one-row trick, and subset sum.',
  minutes: 24,
  blocks: [
    {
      t: 'md',
      md: 'A bag holds 7 kg. Items weigh 1, 3, 4, 5 kg and are worth 1, 4, 5, 7. Each item is taken whole or left. Best value? Taking the most valuable first gives 7 + 1 = 8. The answer is 9.',
    },
    {
      t: 'why',
      problem: 'You have a limit, such as 7 kg, ₹50,000 or 8 hours, and things that each use some of it and give some value. Each thing is taken **whole or not at all**.',
      first: 'Try every possible bag, or take the most valuable things first.',
      hurts: '4 items make 16 bags, but 40 items make over a lakh crore. And "most valuable first" leaves gaps, as you just saw.',
      idea: 'After deciding some items, it no longer matters **which** you took. Only the space left matters. Many bags leave the same space, so solve that case once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Capacity', md: 'The limit: how much the bag can hold.' },
        { term: '0/1', md: 'Each item is used zero times or once. No halves and no second copy.' },
        { term: 'best[i][c]', md: 'The most value possible with only the first i items and capacity c.' },
        { term: 'Subset sum', md: 'The same question without values: can some of the numbers add up to exactly this total?' },
      ],
    },
    { t: 'viz', algo: 'dp1-knap-all', caption: 'The obvious way on three items. Watch how fast the list of bags grows.' },
    {
      t: 'md',
      md: 'Many of those bags leave the same space free. That is the repeated work a table can save. Here is one cell of it, worked by hand.',
    },
    {
      t: 'steps',
      title: 'One cell of the table, by hand (a 4 kg bag)',
      items: [
        { title: 'The items so far', md: 'A pen set of 1 kg worth 1, and a lamp of 3 kg worth 4.' },
        { title: 'The question', md: 'What is the best use of 4 kg?' },
        { title: 'Skip the lamp', md: 'Only the pen set is left: worth 1.' },
        { title: 'Take the lamp', md: 'It uses 3 kg and leaves 1 kg. The best for 1 kg without the lamp is 1. Total 4 + 1 = 5.' },
        { title: 'Keep the better one', md: 'That is 5. The table asks this for every item and every capacity.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-knap-table',
      caption: 'Each cell compares two cells of the row above: skip the item, or take it.',
      ask: [{ at: 'fill', nth: 20, q: 'dp1-q-knap-corner' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What does each item ask me?', md: 'In or out. With n items that is 2ⁿ bags, and many of them look alike from here on.' },
        { ask: 'When are two half-packed bags alike?', md: 'When the same items are still to come and the same room is left. Only the more valuable one matters.' },
        { ask: 'So what must I remember?', md: 'Two numbers: how many items I have looked at, and how much room there is.' },
        { ask: 'How does one item change that?', md: 'Out: the room stays. In: its weight leaves the room, and its value is added.' },
        { ask: 'So what is the method?', md: 'For every item and every room, keep the better of the two cases. That is the **0/1 knapsack**.' },
      ],
    },
    {
      t: 'md',
      md: 'State: best[i][c] = most value using only the first i items with capacity c. For item i there are two choices. **Skip**: best[i − 1][c]. **Take** (if it fits): best[i − 1][c − w] + v. The answer is the corner best[n][C]. A walk back up the table tells which items were taken.',
    },
    {
      t: 'viz',
      algo: 'dp1-knap-1d',
      caption: 'Capacities go from high to low, so best[c − w] is still the old row when it is read.',
      ask: [{ at: 'item', nth: 2, q: 'dp1-q-knap1d-after' }],
    },
    {
      t: 'md',
      md: 'Drop the values and keep only "can this weight be made exactly?". That is **subset sum**: can[s] becomes true when can[s − x] was true. Equal-sum partition asks for can[total / 2].',
    },
    {
      t: 'steps',
      title: 'Which weights can you make with 3 and 5?',
      items: [
        { title: 'Nothing used', md: 'Only 0.' },
        { title: 'Add the 3', md: 'Everything so far, and everything so far plus 3: 0 and 3.' },
        { title: 'Add the 5', md: 'Again both: 0, 3, 5 and 8.' },
        { title: 'Ask', md: '8 is possible. 6 is not, because the 3 may be used only once.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-subset-sum',
      caption: 'Each new number switches on every total that is x more than one already on.',
      ask: [{ at: 'item', nth: 3, q: 'dp1-q-subset-new' }],
    },
    {
      t: 'idea',
      md: '**Skip or take, once.** best[i][c] = max(best[i − 1][c], best[i − 1][c − w] + v). One row is enough if c goes downward.',
      points: ['State: (items used, capacity)', 'Downward c: each item at most once', 'Subset sum: the same table with true/false'],
    },
    {
      t: 'code',
      title: '0/1 knapsack, one row',
      code: {
        cpp: `vector<long long> best(C + 1, 0);
for (int i = 0; i < n; i++)
    for (int c = C; c >= w[i]; c--)            // downward: item i used once
        best[c] = max(best[c], best[c - w[i]] + v[i]);
return best[C];`,
        java: `long[] best = new long[C + 1];
for (int i = 0; i < n; i++)
    for (int c = C; c >= w[i]; c--)            // downward: item i used once
        best[c] = Math.max(best[c], best[c - w[i]] + v[i]);
return best[C];`,
        python: `best = [0] * (C + 1)
for wi, vi in zip(w, v):
    for c in range(C, wi - 1, -1):              # downward: item used once
        best[c] = max(best[c], best[c - wi] + vi)
return best[C]`,
        js: `const best = new Array(C + 1).fill(0);
for (let i = 0; i < n; i++)
  for (let c = C; c >= w[i]; c--)               // downward: item i used once
    best[c] = Math.max(best[c], best[c - w[i]] + v[i]);
return best[C];`,
        c: `long long best[100001] = {0};
for (int i = 0; i < n; i++)
    for (int c = C; c >= w[i]; c--)            /* downward: item i used once */
        if (best[c - w[i]] + v[i] > best[c]) best[c] = best[c - w[i]] + v[i];
return best[C];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Looping c **upward** in the one-row version lets an item be added again and again: best[c − w] may already include it. That is the unbounded knapsack of the next lesson. Direction is the whole difference.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Last evening before the exam', ask: 'You have 5 hours. Topic A takes 2 hours and brings 6 marks, B takes 3 and brings 8, C takes 4 and brings 9. What do you study?', work: ['C alone fills 4 hours: 9 marks, and the hour left is wasted.', 'A and B fill all 5 hours: 6 + 8 = 14.'], answer: 'A and B, 14 marks' },
        { title: 'Two fair piles', ask: 'Can 3, 1, 4 and 2 be split into two piles of equal weight?', work: ['The total is 10, so one pile must be exactly 5.', '3 + 2 = 5, and 1 + 4 is the other pile.'], answer: 'yes' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Budgets', md: 'Which projects to fund when the money is fixed and a half-funded project is worth nothing.' },
        { place: 'Cargo', md: 'Which containers to load when weight is limited.' },
        { place: 'Fair division', md: 'Can these things be split into two piles of equal value? That is subset sum.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-knap-greedy', 'dp1-q-knap-state', 'dp1-q-knap-direction', 'dp1-q-knap-size', 'dp1-q-partition'] },
    {
      t: 'deeper',
      title: 'Pseudo-polynomial time and big weights',
      blocks: [
        {
          t: 'md',
          md: 'The table has (n + 1)(C + 1) cells, so the time is O(n · C). That looks polynomial, but C is a **number**, written in about log C digits. Doubling the digits of C squares the work. Knapsack is NP-hard; the DP is called **pseudo-polynomial**.\n\nWhen weights are huge (10⁹) but values are small, swap the roles: minWeight[i][val] = least weight that reaches value val, and the answer is the largest val with minWeight ≤ C. Time O(n · Σv).',
        },
        {
          t: 'md',
          md: '**Bitset speed-up for subset sum.** Keep can as a bitset: for each x, can |= can << x. Each item costs C / 64 machine words, often 30 to 60 times faster in C++ (std::bitset) or with Python big integers (mask |= mask << x).',
        },
        {
          t: 'complexity',
          rows: [
            { op: '0/1 knapsack', time: 'O(n · C)', space: 'O(C) with one row', note: 'pseudo-polynomial' },
            { op: 'Knapsack by value', time: 'O(n · Σv)', space: 'O(Σv)', note: 'when weights are huge' },
            { op: 'Subset sum, bitset', time: 'O(n · T / 64)', space: 'O(T / 64)', note: 'can |= can << x' },
          ],
        },
      ],
    },
  ],
}

export const coins: Page = {
  id: 'unbounded-knapsack',
  title: 'Unbounded knapsack and coins',
  summary: 'Unlimited copies of each item: fewest coins, counting combinations, and counting orders.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'Coins are 1, 3 and 4, with unlimited copies of each. What is the fewest number of coins that make 6? Greedy takes 4 + 1 + 1 = 3 coins. Can you do better?',
    },
    {
      t: 'why',
      problem: 'In the last lesson each item could be used once. Coins are different: the till has as many of each as you need.',
      first: 'Give the largest coin that fits, again and again.',
      hurts: 'That works for Indian notes, but not for every set of coins. With 1, 5 and 8, paying 10 greedily takes 8 + 1 + 1, while 5 + 5 is only two coins.',
      idea: 'Think about the **last coin** handed over. Remove it, and what is left is a smaller amount whose best answer you already know.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Unbounded', md: 'Each item may be used any number of times.' },
        { term: 'Combination of coins', md: 'Which coins are used, whatever their order: 1 + 2 and 2 + 1 are the same.' },
        { term: 'Order of coins', md: 'Now 1 + 2 and 2 + 1 count as two.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-last-coin',
      caption: 'We do not know the best payment, but we know it ends with some coin.',
    },
    {
      t: 'md',
      md: 'The same question, on an amount you can check with your fingers.',
    },
    {
      t: 'steps',
      title: 'Pay 5 with coins 1, 3 and 4',
      items: [
        { title: 'Small amounts first', md: '1 takes one coin, 2 takes two, 3 takes one and 4 takes one.' },
        { title: 'If the last coin is 1', md: '4 is left, which takes one coin. Total 2.' },
        { title: 'If the last coin is 3', md: '2 is left, which takes two coins. Total 3.' },
        { title: 'If the last coin is 4', md: '1 is left, which takes one coin. Total 2.' },
        { title: 'Keep the smallest', md: '2 coins for 5. We tried only three last coins, not every pile.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-coin-min',
      caption: 'Every coin is tried as the last coin. The best of them wins.',
      ask: [{ at: 'try', nth: 7, q: 'dp1-q-coin-six' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why can I not trust the largest coin?', md: 'For 6, the 4 leaves 2, and 2 is awkward with coins 1, 3 and 4.' },
        { ask: 'What do I know about the best payment?', md: 'Not much. But it has a last coin, and there are only three choices for it.' },
        { ask: 'What if I take the last coin away?', md: 'The rest must be a best payment too. If a better one existed, I would use it and improve the whole.' },
        { ask: 'Which answers do I need, then?', md: 'Those for smaller amounts. So work from 0 upwards, and everything is ready.' },
        { ask: 'So what is the method?', md: 'For each amount, try every coin as the last one and keep the fewest. This is **coin change**, an unbounded knapsack.' },
      ],
    },
    {
      t: 'md',
      md: 'With unlimited copies, the amount left after the last coin is again any amount, so fewest[a] = 1 + min over coins of fewest[a − coin]. In the one-row knapsack this is the **upward** loop: best[c − w] may already contain the same item, and that is allowed now.',
    },
    {
      t: 'steps',
      title: 'Ways to pay 3 with coins 1 and 2',
      items: [
        { title: 'Only coin 1', md: 'Amounts 0, 1, 2 and 3 each have 1 way.' },
        { title: 'Now allow coin 2, amount 2', md: 'The old way, and a 2 added to amount 0: 1 + 1 = 2.' },
        { title: 'Amount 3', md: 'The old way, and a 2 added to amount 1: 1 + 1 = 2.' },
        { title: 'Read them', md: '1 + 1 + 1 and 1 + 2. The order 2 + 1 was not counted again, because coin 2 came second.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-coin-ways',
      caption: 'Coins in the outer loop: each combination is counted once, with its coins in a fixed order.',
      ask: [{ at: 'coin', nth: 2, q: 'dp1-q-coinways-five' }],
    },
    {
      t: 'md',
      md: 'Counting needs care. 1 + 2 and 2 + 1 are the same **combination** but different **orders**. Put the coins in the outer loop and every combination is built in one coin order. Put the amounts in the outer loop and any coin may come last, so orders are counted.',
    },
    {
      t: 'viz',
      algo: 'dp1-coin-orders',
      caption: 'Amounts in the outer loop: the same recurrence now counts sequences.',
      ask: [{ at: 'add', nth: 5, q: 'dp1-q-orders-four' }],
    },
    {
      t: 'idea',
      md: '**The loop order is part of the definition.** Coins outside counts combinations. Amounts outside counts orders. For fewest coins, both orders give the same minimum.',
      points: ['fewest[a] = 1 + min fewest[a − coin]', 'Combinations: for coin, for a', 'Orders: for a, for coin'],
    },
    {
      t: 'code',
      title: 'Fewest coins and combinations',
      code: {
        cpp: `const int INF = 1e9;
vector<int> fewest(A + 1, INF); fewest[0] = 0;
for (int a = 1; a <= A; a++)
    for (int c : coins) if (c <= a) fewest[a] = min(fewest[a], fewest[a - c] + 1);

vector<long long> ways(A + 1, 0); ways[0] = 1;
for (int c : coins)                         // coins outside: combinations
    for (int a = c; a <= A; a++) ways[a] += ways[a - c];`,
        java: `final int INF = 1_000_000_000;
int[] fewest = new int[A + 1]; Arrays.fill(fewest, INF); fewest[0] = 0;
for (int a = 1; a <= A; a++)
    for (int c : coins) if (c <= a) fewest[a] = Math.min(fewest[a], fewest[a - c] + 1);

long[] ways = new long[A + 1]; ways[0] = 1;
for (int c : coins)                         // coins outside: combinations
    for (int a = c; a <= A; a++) ways[a] += ways[a - c];`,
        python: `INF = float('inf')
fewest = [0] + [INF] * A
for a in range(1, A + 1):
    fewest[a] = min((fewest[a - c] + 1 for c in coins if c <= a), default=INF)

ways = [1] + [0] * A
for c in coins:                             # coins outside: combinations
    for a in range(c, A + 1):
        ways[a] += ways[a - c]`,
        js: `const fewest = [0, ...new Array(A).fill(Infinity)];
for (let a = 1; a <= A; a++)
  for (const c of coins) if (c <= a) fewest[a] = Math.min(fewest[a], fewest[a - c] + 1);

const ways = [1, ...new Array(A).fill(0)];
for (const c of coins)                      // coins outside: combinations
  for (let a = c; a <= A; a++) ways[a] += ways[a - c];`,
        c: `int fewest[10001]; long long ways[10001] = {1};
fewest[0] = 0;
for (int a = 1; a <= A; a++) {
    fewest[a] = 1000000000;
    for (int k = 0; k < m; k++)
        if (coins[k] <= a && fewest[a - coins[k]] + 1 < fewest[a]) fewest[a] = fewest[a - coins[k]] + 1;
}
for (int k = 0; k < m; k++)                 /* coins outside: combinations */
    for (int a = coins[k]; a <= A; a++) ways[a] += ways[a - coins[k]];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Use a large finite value for "impossible", not INT_MAX: INT_MAX + 1 overflows to a negative number and wins every min. Print −1 when the final cell is still "impossible".',
    },
    {
      t: 'examples',
      items: [
        { title: 'Cutting a rod', ask: 'A rod is 4 m long. Pieces of 1, 2, 3 and 4 m sell for ₹2, ₹5, ₹7 and ₹9. What is the most you can get?', work: ['1 m: 2. 2 m: 5, better than 2 + 2.', '3 m: 7 in one piece, and 5 + 2 is also 7.', '4 m: 9 in one piece, 7 + 2 = 9, but 5 + 5 = 10.'], answer: '₹10' },
        { title: 'Four runs', ask: 'You score 4 runs with ones and twos only. How many combinations are there, and how many orders?', work: ['Combinations: 1 1 1 1, 1 1 2 and 2 2.', 'Orders: 1 1 1 1 has 1, 1 1 2 has 3, and 2 2 has 1.'], answer: '3 combinations, 5 orders' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Vending machines', md: 'Giving change with the fewest coins, whatever coins the country uses.' },
        { place: 'Cutting rods or cloth', md: 'A long piece can be cut into any number of standard lengths, each with its own price.' },
        { place: 'Cricket scores', md: 'In how many ways can a score be made from singles, fours and sixes?' },
      ],
    },
    { t: 'check', ids: ['dp1-q-coin-greedy-fail', 'dp1-q-loop-order', 'dp1-q-unbounded-direction', 'dp1-q-coin-impossible', 'dp1-q-rod'] },
    {
      t: 'deeper',
      title: 'The unbounded family',
      blocks: [
        {
          t: 'md',
          md: '**Rod cutting.** A rod of length n sells in pieces; a piece of length k earns p[k]. best[L] = max over k ≤ L of p[k] + best[L − k]. That is an unbounded knapsack where length is the capacity.\n\n**Why greedy works for Indian notes.** For 1, 2, 5, 10, 20, 50, 100, 200, 500, 2000, taking the largest note is always optimal (a "canonical" system). For 1, 3, 4 it is not. When unsure, run the DP.',
        },
        {
          t: 'md',
          md: '**Bounded copies.** If item i has at most k copies, split it into bundles of 1, 2, 4, …, and a remainder. Each bundle is a 0/1 item, and any count up to k is a sum of bundles. That turns k copies into about log k items.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Fewest coins', time: 'O(A · m)', space: 'O(A)', note: 'm coin kinds' },
            { op: 'Count combinations or orders', time: 'O(A · m)', space: 'O(A)', note: 'loop order decides which' },
            { op: 'Bounded copies (binary split)', time: 'O(C · Σ log kᵢ)', space: 'O(C)', note: 'then 0/1 knapsack' },
          ],
        },
      ],
    },
  ],
}

export const lis: Page = {
  id: 'lis',
  title: 'Longest increasing subsequence',
  summary: 'The O(n²) DP over "ends at i", the O(n log n) tails method, and rebuilding the subsequence.',
  minutes: 24,
  blocks: [
    {
      t: 'md',
      md: 'In 10 9 2 5 3 7 101 18, what is the longest run of numbers, kept in order but not necessarily next to each other, that strictly increases? Hint: it has 4 numbers.',
    },
    {
      t: 'why',
      problem: 'You have values in the order they happened, such as marks, prices or heights, and you want the longest **rising** thread through them. You may skip values, but never move them.',
      first: 'Start at the first number and always take the next bigger one.',
      hurts: 'In 3 10 4 5 6 that takes 3 and 10, then stops. Skipping 10 gives 3 4 5 6. Trying all selections of 60 numbers means more than 10¹⁸ of them.',
      idea: 'To add a number to a thread, you only need to know the thread\'s **last value**. So keep one answer for each possible last number.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Subsequence', md: 'What is left after crossing out some items. The order stays, and gaps are fine.' },
        { term: 'Strictly increasing', md: 'Each number is bigger than the one before it. Equal is not enough.' },
        { term: 'len[i]', md: 'The longest rising thread that ends exactly at number i.' },
        { term: 'Binary search', md: 'Finding a place in a sorted list by halving it each time.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-next-bigger',
      caption: 'Follow the tempting way first. Which mark closed the door?',
    },
    {
      t: 'md',
      md: 'Taking a number is a promise: everything later must be bigger. So keep track of how each row ends.',
    },
    {
      t: 'steps',
      title: 'By hand on 3 10 4 5',
      items: [
        { title: 'Ends at 3', md: 'Nothing is before it: length 1.' },
        { title: 'Ends at 10', md: '3 can come before it: length 2.' },
        { title: 'Ends at 4', md: '3 can come before it, but 10 cannot: length 2.' },
        { title: 'Ends at 5', md: 'It can follow 3 (length 1) or 4 (length 2). Take the longer one and add 1: length 3.' },
        { title: 'The answer', md: 'The largest length is 3, for 3 4 5.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-lis-n2',
      caption: 'For each end i, every smaller earlier number may come right before it.',
      ask: [{ at: 'start', nth: 6, q: 'dp1-q-lis-len5' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What went wrong with "take the next bigger"?', md: 'It committed to one row. The 9 made it impossible to take 4, 5 and 7.' },
        { ask: 'What decides whether a new number can join a row?', md: 'Only the last number of that row. The ones before it do not matter.' },
        { ask: 'So which rows should I remember?', md: 'For each number, the longest row that ends with it. That is one answer per position.' },
        { ask: 'How does a new number find its answer?', md: 'It looks at all earlier, smaller numbers, joins the longest of their rows, and adds 1.' },
        { ask: 'So what is the method?', md: 'Fill "longest row ending here" from left to right and take the largest. It is the **longest increasing subsequence**.' },
      ],
    },
    {
      t: 'md',
      md: 'The trick is the state: len[i] = longest increasing subsequence that **ends exactly at i**. Then a[i] follows some earlier a[j] < a[i], so len[i] = 1 + max len[j]. The answer is the largest len[i], since the best run can end anywhere. Two loops: O(n²).',
    },
    {
      t: 'viz',
      algo: 'dp1-lis-tails',
      caption: 'tails stays sorted. Each number replaces the first tail that is not smaller, or extends the list.',
      ask: [{ at: 'search', nth: 5, q: 'dp1-q-tails-after' }],
    },
    {
      t: 'md',
      md: 'For n = 10⁵, O(n²) is too slow. Keep tails[k] = smallest possible last value of an increasing run of length k + 1. Smaller tails leave more room to grow, and tails is always sorted, so one binary search places each number: O(n log n).',
    },
    {
      t: 'steps',
      title: 'The faster way on 3 10 4 5: keep the smallest endings',
      items: [
        { title: '3', md: 'A row of 1 can end in 3. Write 3.' },
        { title: '10', md: 'It extends the row: 3, 10.' },
        { title: '4', md: 'A row of 2 can now end in 4, which is easier to extend than 10: 3, 4.' },
        { title: '5', md: 'It extends again: 3, 4, 5. Three entries, so the longest row has 3 numbers.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp1-lis-path',
      caption: 'parent[i] remembers which j gave len[i]. Following the links from the best end rebuilds the run.',
      ask: [{ at: 'back', nth: 1, q: 'dp1-q-lis-parent' }],
    },
    {
      t: 'idea',
      md: '**"Ends at i" makes the state work.** Then every transition only needs to know the last value. Keep a parent per cell to rebuild the answer.',
      points: ['O(n²): len[i] = 1 + max len[j], a[j] < a[i]', 'O(n log n): sorted tails + lower bound', 'parent[] rebuilds the subsequence'],
    },
    {
      t: 'code',
      title: 'LIS in O(n log n)',
      code: {
        cpp: `vector<int> tails;
for (int x : a) {
    auto it = lower_bound(tails.begin(), tails.end(), x);   // first tail >= x
    if (it == tails.end()) tails.push_back(x); else *it = x;
}
return tails.size();`,
        java: `int[] tails = new int[n]; int size = 0;
for (int x : a) {
    int lo = 0, hi = size;                       // first tail >= x
    while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
    tails[lo] = x;
    if (lo == size) size++;
}
return size;`,
        python: `from bisect import bisect_left
tails = []
for x in a:
    k = bisect_left(tails, x)                    # first tail >= x
    if k == len(tails): tails.append(x)
    else: tails[k] = x
return len(tails)`,
        js: `const tails = [];
for (const x of a) {
  let lo = 0, hi = tails.length;               // first tail >= x
  while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
  tails[lo] = x;
}
return tails.length;`,
        c: `int size = 0;                                  /* tails[] has room for n */
for (int i = 0; i < n; i++) {
    int lo = 0, hi = size;                       /* first tail >= a[i] */
    while (lo < hi) { int mid = (lo + hi) / 2; if (tails[mid] < a[i]) lo = mid + 1; else hi = mid; }
    tails[lo] = a[i];
    if (lo == size) size++;
}
return size;`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'For **non-decreasing** runs (equal values allowed), search for the first tail **greater than** x (upper bound) instead of greater or equal. And tails is not the subsequence itself: rebuild with parents.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Rising temperatures', ask: 'Readings are 2, 5, 3, 4 and 1. How long is the longest rising row?', work: ['Ends at 2: 1. Ends at 5: 2. Ends at 3: 2.', 'Ends at 4: after 3, so 3. Ends at 1: 1.'], answer: '3, for 2 3 4' },
        { title: 'Endings by hand', ask: 'Use the faster way on 4 8 2 5 7. What does the list of endings look like at the end?', work: ['4, then 4 8.', '2 replaces 4: 2 8. 5 replaces 8: 2 5.', '7 is larger than all of them: 2 5 7.'], answer: '2 5 7, so the length is 3' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Comparing file versions', md: 'Some diff tools match lines that appear once in both files, then keep the longest rising run of their positions.' },
        { place: 'Stacking boxes', md: 'Each box must be smaller than the one under it. Sort by one side, then find the longest run on the other.' },
        { place: 'Trends', md: 'The longest steady rise hidden in noisy readings.' },
      ],
    },
    { t: 'check', ids: ['dp1-q-lis-state', 'dp1-q-lis-answer-any', 'dp1-q-tails-sorted', 'dp1-q-lis-nondecr', 'dp1-q-lis-apps'] },
    {
      t: 'deeper',
      title: 'Why tails works, and where LIS hides',
      blocks: [
        {
          t: 'md',
          md: '**tails is sorted.** A run of length k + 2 contains a run of length k + 1 that ends before its last value, so the smallest end for length k + 1 is less than the smallest end for length k + 2.\n\n**Replacing is safe.** If x replaces tails[k], then x ends a run of length k + 1 (it extends a run of length k ending in tails[k − 1] < x) and x ≤ old tails[k]. Every future extension possible before is still possible.',
        },
        {
          t: 'md',
          md: '**Hidden LIS.** Nesting envelopes or stacking boxes: sort by width ascending and, for equal widths, height **descending**, then take the LIS of heights. Fewest decreasing sequences to cover an array equals its LIS length (Dilworth / patience sorting).',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'LIS, DP', time: 'O(n²)', space: 'O(n)', note: 'easy to rebuild with parent[]' },
            { op: 'LIS, tails', time: 'O(n log n)', space: 'O(n)', note: 'store indices too to rebuild' },
          ],
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'DP I cheatsheet',
  summary: 'Every recurrence of the chapter on one page, with its state, its order and its cost.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '**1D states**\n\n| Problem | State | Recurrence | Cost |\n|---|---|---|---|\n| Fibonacci, stairs | ways[i] | ways[i − 1] + ways[i − 2] | O(n), O(1) memory |\n| Min cost stairs | best[i] | cheaper of the two steps below | O(n) |\n| House robber | best[i] for first i | max(best[i − 1], best[i − 2] + a[i − 1]) | O(n) |\n| Decode ways | ways[i] for first i | one-digit + two-digit piece | O(n) |\n| Frog, k jumps | cost[j] | min over last k of cost[i] + jump | O(n · k) |',
    },
    {
      t: 'md',
      md: '**Grids**\n\n| Problem | State | Recurrence | Cost |\n|---|---|---|---|\n| Grid paths | paths[r][c] | above + left (wall = 0) | O(R · C) |\n| Min path sum | best[r][c] | cost + min(above, left) | O(R · C) |',
    },
    {
      t: 'md',
      md: '**Knapsacks and LIS**\n\n| Problem | State | Recurrence | Cost |\n|---|---|---|---|\n| 0/1 knapsack | best[c] | c downward: max(best[c], best[c − w] + v) | O(n · C) |\n| Unbounded / coins | best[c] | c upward | O(n · C) |\n| Coin combinations | ways[a] | coins outside, a inside | O(A · m) |\n| Coin orders | ways[a] | a outside, coins inside | O(A · m) |\n| LIS | len[i] ending at i | 1 + max len[j], a[j] < a[i] | O(n²) or O(n log n) |',
    },
    {
      t: 'steps',
      title: 'Solving a new DP problem',
      items: [
        { title: 'State', md: 'Write in one sentence what dp[...] means. Add an index for every fact the future needs.' },
        { title: 'Transition', md: 'Split by the last choice. Each part is a smaller state.' },
        { title: 'Base and order', md: 'Fill the smallest states first; check no state reads itself.' },
        { title: 'Answer and memory', md: 'Which cell is the answer? Which old rows can be dropped?' },
      ],
    },
    {
      t: 'code',
      title: 'Top-down template',
      code: {
        cpp: `unordered_map<long long, long long> memo;
long long solve(long long state) {
    if (isBase(state)) return baseValue(state);
    if (auto it = memo.find(state); it != memo.end()) return it->second;
    long long best = combine(/* solve(smaller states) */);
    return memo[state] = best;
}`,
        java: `Map<Long, Long> memo = new HashMap<>();
long solve(long state) {
    if (isBase(state)) return baseValue(state);
    Long hit = memo.get(state);
    if (hit != null) return hit;
    long best = combine(/* solve(smaller states) */);
    memo.put(state, best);
    return best;
}`,
        python: `from functools import cache

@cache
def solve(state):
    if is_base(state):
        return base_value(state)
    return combine(...)          # solve(smaller states)`,
        js: `const memo = new Map();
function solve(state) {
  if (isBase(state)) return baseValue(state);
  if (memo.has(state)) return memo.get(state);
  const best = combine(/* solve(smaller states) */);
  memo.set(state, best);
  return best;
}`,
        c: `long long memo[MAXS]; char seen[MAXS];
long long solve(int state) {
    if (is_base(state)) return base_value(state);
    if (seen[state]) return memo[state];
    seen[state] = 1;
    return memo[state] = combine(/* solve(smaller states) */);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'Stuck? Write the brute-force recursion first. Look at its parameters: they are the state. If the same parameters repeat, add a memo. Then, if needed, turn it into a loop.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: DP I',
  summary: 'Twenty questions from the whole chapter, mixed kinds.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Answer without looking back. Each explanation names the lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Dynamic programming I: chapter test',
      ids: [
        'dp1-t-overlap', 'dp1-t-memo-calls', 'dp1-t-stairs', 'dp1-t-state', 'dp1-t-order', 'dp1-t-rolling', 'dp1-t-robber', 'dp1-t-decode',
        'dp1-t-grid', 'dp1-t-grid-wall', 'dp1-t-knap', 'dp1-t-knap-dir', 'dp1-t-subset', 'dp1-t-coins', 'dp1-t-loop-order', 'dp1-t-lis',
        'dp1-t-tails', 'dp1-t-pseudo', 'dp1-t-fill', 'dp1-t-match',
      ],
    },
  ],
}
