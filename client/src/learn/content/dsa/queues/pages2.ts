import type { Page } from '../../../types'

/* ═══════════════════════════════ 5. Sliding window maximum ═══════════════════════════════ */

export const slidingWindowMax: Page = {
  id: 'sliding-window-max',
  title: 'Sliding window maximum',
  summary: 'The maximum of every window of size k in O(n): a deque of candidates whose values fall from front to back. Also the first negative and the spread of every window.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        A window of 3 slides over 1 3 −1 −3 5 3 6 7. What is the largest value in each window? Recomputing costs O(k) per window, a heap O(log n). A deque does it in **O(1) amortised**: a favourite interview question.
      `,
    },
    {
      t: 'why',
      problem: 'A weather site shows the highest temperature of the last 24 hours, and updates it every hour for years of data.',
      first: 'For every hour, look at the last 24 values and take the largest.',
      hurts: 'With n values and a window of k that is n · k looks. For a million values and k = 10,000 it is 10 billion.',
      idea: 'If a newer value is at least as big, the older one **can never win again**: it is not bigger, and it leaves first. Cross it off.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Window', md: 'k neighbouring values that move one step at a time.' },
        { term: 'Slide out', md: 'Become older than the window allows.' },
        { term: 'Candidate', md: 'A value that may still become the maximum.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-scene-temps',
      caption: 'Faded bars are crossed off for good. What stays always falls from left to right.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is wasted from one window to the next?', md: 'Only one value leaves and one comes. All the others are compared again for nothing.' },
        { ask: 'Is it enough to remember the maximum?', md: 'No. When it leaves, I need the next best, and after that the next.' },
        { ask: 'Which values can never be the maximum again?', md: 'An older one that is not bigger than a newer one. The newer one stays longer and is at least as good.' },
        { ask: 'What do the others look like?', md: 'Older ones are bigger, newer ones smaller. The list falls, so the maximum is always at the front.' },
        { ask: 'So what is the method?', md: 'New value: cross off smaller ones from the back. Too old: drop from the front. That needs both ends: a **monotonic deque**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Windows of 3 on 1 3 −1 −3 5',
      items: [
        { title: '1, then 3', md: '3 is newer and bigger. Cross off 1. List: 3.' },
        { title: '−1', md: 'Smaller, but it may win later, when 3 has left. List: 3 −1. First window: maximum 3.' },
        { title: '−3', md: 'List: 3 −1 −3. Maximum 3.' },
        { title: '5', md: 'Bigger than everyone, and newer. Cross all off (3 has slid out anyway). List: 5. Maximum 5.' },
      ],
    },
    {
      t: 'md',
      md: `**Why not keep only the maximum?** Because one day it slides out, and then you need the runner-up, and later the one after that. So keep a short list of future champions, best and oldest first.`,
    },
    {
      t: 'viz',
      algo: 'que-window-max',
      ask: [{ at: 'max', nth: 2, q: 'que-q-ask-beat' }],
      caption: 'A new value pops every older value it beats from the back. The front leaves when it falls out of the window. The front is the maximum.',
    },
    {
      t: 'idea',
      md: '**An older value that is not bigger than a newer one can never be a maximum again.** Throw it away. The survivors fall from front to back, so the front is the answer.',
      points: ['store indices, to know when the front leaves', 'back: pop while a[back] ≤ a[i]', 'front: pop when it is ≤ i − k'],
    },
    {
      t: 'code',
      title: 'Sliding window maximum',
      code: {
        cpp: `vector<int> windowMax(const vector<int>& a, int k) {
    deque<int> d; vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!d.empty() && a[d.back()] <= a[i]) d.pop_back();
        d.push_back(i);
        if (d.front() <= i - k) d.pop_front();
        if (i >= k - 1) out.push_back(a[d.front()]);
    }
    return out;
}`,
        java: `List<Integer> windowMax(int[] a, int k) {
    ArrayDeque<Integer> d = new ArrayDeque<>(); List<Integer> out = new ArrayList<>();
    for (int i = 0; i < a.length; i++) {
        while (!d.isEmpty() && a[d.peekLast()] <= a[i]) d.pollLast();
        d.addLast(i);
        if (d.peekFirst() <= i - k) d.pollFirst();
        if (i >= k - 1) out.add(a[d.peekFirst()]);
    }
    return out;
}`,
        python: `def window_max(a, k):
    d, out = deque(), []
    for i, x in enumerate(a):
        while d and a[d[-1]] <= x: d.pop()
        d.append(i)
        if d[0] <= i - k: d.popleft()
        if i >= k - 1: out.append(a[d[0]])
    return out`,
        js: `function windowMax(a, k) {
  const d = new Int32Array(a.length), out = [];
  let h = 0, t = 0;
  for (let i = 0; i < a.length; i++) {
    while (h < t && a[d[t - 1]] <= a[i]) t--;
    d[t++] = i;
    if (d[h] <= i - k) h++;
    if (i >= k - 1) out.push(a[d[h]]);
  }
  return out;
}`,
        c: `int window_max(const int *a, int n, int k, int *out, int *d) {
    int h = 0, t = 0, m = 0;
    for (int i = 0; i < n; i++) {
        while (h < t && a[d[t - 1]] <= a[i]) t--;
        d[t++] = i;
        if (d[h] <= i - k) h++;
        if (i >= k - 1) out[m++] = a[d[h]];
    }
    return m;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## A simpler window queue

        The first negative of every window needs no pops from the back: queue only the negatives, and drop the front when it slides out.
      `,
    },
    {
      t: 'viz',
      algo: 'que-first-negative',
      caption: 'Indices join in increasing order, so the leftmost negative in the window is always the front.',
    },
    {
      t: 'md',
      md: `
        For the **minimum** of every window, flip the rule: pop while a[back] ≥ a[i]. Run both deques side by side and you get max − min of every window in one pass.
      `,
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Windows of 2',
          ask: 'Maximum of every window of 2 in 4 2 5 1.',
          work: ['4, then 4 2: maximum 4.', '5 crosses off 2, and 4 is too old: maximum 5.', '5 1: maximum 5.'],
          answer: '4, 5, 5',
        },
        {
          title: 'Who is still in the race?',
          ask: 'Window of 4 over 7 3 5 2. Which values are kept?',
          work: ['7, then 7 3.', '5 crosses off 3: 7 5.', '2 joins: 7 5 2.'],
          answer: '7 5 2',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Monitoring', md: '"Highest load in the last 5 minutes", drawn as a moving line.' },
        { place: 'Finance', md: 'The highest price of the last 20 days is a common line on price charts.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The rule in one picture',
      md: 'It is like picking a team captain for each season. A younger player who is better than you, and will stay longer, ends your chances. The list is always sorted from best and oldest to weakest and youngest.',
    },
    {
      t: 'check',
      ids: ['que-q-ask-beat', 'que-q-wmax-trace', 'que-q-wmax-indices', 'que-q-wmax-cost', 'que-q-wmin-rule', 'que-q-first-neg', 'que-q-deque-size'],
    },
    {
      t: 'deeper',
      title: 'Other ways, and why the deque wins',
      blocks: [
        {
          t: 'md',
          md: `
            **Four solutions, four costs.** Recompute: O(nk). Max-heap of (value, index) with lazy deletion of expired tops: O(n log n). Balanced tree / multiset with real deletion: O(n log k). Monotonic deque: O(n), and the deque never holds more than k indices.

            **Blocks of k.** Another O(n) method: split the array into blocks of k, compute prefix maximums inside each block from the left and suffix maximums from the right. A window [i, i + k − 1] spans at most two blocks, so its maximum is max(suffix[i], prefix[i + k − 1]). No deque, and easy to vectorise.

            **≤ or <?** Popping on ≤ keeps only strictly falling values; popping on < keeps equal values too. Both give correct maximums because the front is always checked by index. ≤ keeps the deque smaller.

            **The 2D version.** For the maximum of every k × k square, run the 1D method on each row (giving row maxima of width k), then on each column of that result: O(rows × cols).

            **Streams.** Because every value is handled once in arrival order, the method works on an endless stream: memory is O(k), not O(n).
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 6. The monotonic queue ═══════════════════════════════ */

export const monotonicQueue: Page = {
  id: 'monotonic-queue',
  title: 'The monotonic queue',
  summary: 'The sliding-window deque as a general tool: shortest subarray with sum at least k (negatives allowed), the longest window within a limit, and DP whose transition is a window maximum.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `
        The window-maximum deque is a **monotonic queue**: values only rise (or only fall) from front to back. It shines whenever the best candidate for a range changes as the range slides. Here it answers three harder questions.
      `,
    },
    {
      t: 'why',
      problem: 'A shop writes down its profit each day; some days are losses. What is the shortest run of days that earned at least k?',
      first: 'Try every start day, and add up days until the sum reaches k.',
      hurts: 'That is O(n²). And the usual sliding window fails, because a loss makes the sum **fall** when the window grows.',
      idea: 'Use prefix sums and keep only start days that can still win. The two rules from the last lesson remove the rest: too old, or beaten by a newer one.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Prefix sum P[j]', md: 'The total of the first j values. The sum of a range is a later P minus an earlier P.' },
        { term: 'Candidate start', md: 'A place where the best subarray may still begin.' },
        { term: 'Used up', md: 'A start that already found its nearest end. Any later end would be longer.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-scene-till',
      caption: 'Look at the money in the till, and watch which starting evenings are crossed off.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why does the usual window fail?', md: 'It shrinks when the sum is large enough, trusting that more days mean more money. A loss breaks that.' },
        { ask: 'How do I get rid of the single days?', md: 'Use the till: a run earned "till after − till before". Now I look for two evenings with a large enough difference.' },
        { ask: 'Which starting evenings are useless?', md: 'An earlier one with more in the till. A later start with less gives more money in fewer days.' },
        { ask: 'And a start that already worked?', md: 'It is used up. Any later end would only make its run longer.' },
        { ask: 'So what is the method?', md: 'Keep the starts with a rising till. Take from the front when it works, cross off at the back when beaten: a **monotonic queue** over prefix sums.' },
      ],
    },
    {
      t: 'md',
      md: `
        ## Shortest subarray with sum ≥ k

        With negative numbers, the plain two-pointer window fails: growing a window can lower its sum. Use prefix sums. A subarray (s, j] has sum P[j] − P[s]; for each end j, find the latest start s with P[s] ≤ P[j] − k.
      `,
    },
    {
      t: 'steps',
      title: 'Shortest sum ≥ 3 in 2 −1 2',
      items: [
        { title: 'Prefix sums', md: 'P = 0, 2, 1, 3. A subarray’s sum is a later P minus an earlier P.' },
        { title: 'P = 2', md: '2 − 0 = 2, not enough. Candidate starts: 0 and 2.' },
        { title: 'P = 1', md: 'A start at 1 needs less than the start at 2, and it is later, so shorter. Cross off 2. Starts: 0 and 1.' },
        { title: 'P = 3', md: '3 − 0 = 3, enough. The length is 3. That start is used up, because any later end would only be longer.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-shortest-sum',
      ask: [{ at: 'push', nth: 4, q: 'que-q-ask-shortest' }],
      caption: 'Front: a start that found its partner is finished. Back: a start beaten by a later start with a smaller prefix sum can never win.',
    },
    {
      t: 'idea',
      md: '**Remove a candidate the moment it can no longer be the answer.** From the front when it is used up, from the back when a newer candidate beats it. Every index then enters and leaves once: O(n).',
      points: ['shortest sum ≥ k: prefix sums rising', 'window max − min ≤ limit: a falling and a rising deque', 'DP over the last k states: the window maximum of the DP'],
    },
    {
      t: 'code',
      title: 'Shortest subarray with sum at least k',
      code: {
        cpp: `int shortest(const vector<long long>& a, long long k) {
    int n = a.size(); vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];
    deque<int> d; int best = n + 1;
    for (int j = 0; j <= n; j++) {
        while (!d.empty() && P[j] - P[d.front()] >= k) { best = min(best, j - d.front()); d.pop_front(); }
        while (!d.empty() && P[d.back()] >= P[j]) d.pop_back();
        d.push_back(j);
    }
    return best <= n ? best : -1;
}`,
        java: `int shortest(long[] a, long k) {
    int n = a.length; long[] P = new long[n + 1];
    for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];
    ArrayDeque<Integer> d = new ArrayDeque<>(); int best = n + 1;
    for (int j = 0; j <= n; j++) {
        while (!d.isEmpty() && P[j] - P[d.peekFirst()] >= k) best = Math.min(best, j - d.pollFirst());
        while (!d.isEmpty() && P[d.peekLast()] >= P[j]) d.pollLast();
        d.addLast(j);
    }
    return best <= n ? best : -1;
}`,
        python: `def shortest(a, k):
    P = [0]
    for x in a: P.append(P[-1] + x)
    d, best = deque(), len(a) + 1
    for j, pj in enumerate(P):
        while d and pj - P[d[0]] >= k: best = min(best, j - d.popleft())
        while d and P[d[-1]] >= pj: d.pop()
        d.append(j)
    return best if best <= len(a) else -1`,
        js: `function shortest(a, k) {
  const n = a.length, P = [0];
  for (const x of a) P.push(P[P.length - 1] + x);
  const d = []; let h = 0, best = n + 1;
  for (let j = 0; j <= n; j++) {
    while (h < d.length && P[j] - P[d[h]] >= k) best = Math.min(best, j - d[h++]);
    while (h < d.length && P[d[d.length - 1]] >= P[j]) d.pop();
    d.push(j);
  }
  return best <= n ? best : -1;
}`,
        c: `int shortest(const long long *P, int n, long long k, int *d) {   /* P has n + 1 sums */
    int h = 0, t = 0, best = n + 1;
    for (int j = 0; j <= n; j++) {
        while (h < t && P[j] - P[d[h]] >= k) { if (j - d[h] < best) best = j - d[h]; h++; }
        while (h < t && P[d[t - 1]] >= P[j]) t--;
        d[t++] = j;
    }
    return best <= n ? best : -1;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Two deques at once

        The longest window whose max − min is at most a limit: keep a falling deque for the maximum and a rising one for the minimum. When they drift too far apart, step the left end in.
      `,
    },
    {
      t: 'viz',
      algo: 'que-limit',
      caption: 'Counting windows instead of measuring the longest uses the same loop: add hi − lo + 1 at every hi.',
    },
    {
      t: 'md',
      md: `
        ## A deque inside a DP

        best[i] = a[i] + max(best[i − k … i − 1]). That inner maximum is a sliding window over the DP itself, so the deque turns O(nk) into O(n).
      `,
    },
    {
      t: 'viz',
      algo: 'que-jump',
      caption: 'The deque holds DP values falling from front to back; the front is the best cell to jump from.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'With a loss',
          ask: 'Shortest run with a sum of at least 5 in 3 −2 5.',
          work: ['Till: 0 3 1 6.', '6 − 0 = 6: length 3. 6 − 1 = 5: length 1.'],
          answer: '1 (the 5 alone)',
        },
        {
          title: 'Spread at most 2',
          ask: 'The longest run in 4 5 7 6 where max − min is at most 2.',
          work: ['4 5: spread 1. 4 5 7: spread 3, too much, drop the 4.', '5 7: spread 2. 5 7 6: spread 2.'],
          answer: '3 (5 7 6)',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Steady readings', md: 'The longest time in which a sensor changed by at most a set limit is the two-deque problem below.' },
        { place: 'Faster dynamic programming', md: 'When each step takes the best of the last k results, this queue removes the factor k.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'How to recognise it',
      md: 'Ask two questions. Do candidates expire in the order they came? Can a newer candidate make an older one useless? Two times yes means a monotonic queue, and usually O(n) instead of O(n log n) or O(nk).',
    },
    {
      t: 'check',
      ids: ['que-q-ask-shortest', 'que-q-negatives', 'que-q-short-why-back', 'que-q-limit-trace', 'que-q-count-windows', 'que-q-jump', 'que-q-constrained'],
    },
    {
      t: 'deeper',
      title: 'Monotonic queue optimisation of DP',
      blocks: [
        {
          t: 'md',
          md: `
            **The pattern.** Any recurrence dp[i] = cost(i) + min or max of (dp[j] + f(j)) over a window i − k ≤ j < i, where f depends only on j, is a sliding window extremum of g(j) = dp[j] + f(j). Push g(j) into a monotonic deque, expire j < i − k, read the front. That is O(n) instead of O(nk). Bounded knapsack (each item at most c copies) uses it per remainder class to get O(n·W).

            **When the window is not a range.** If the allowed j depend on i in a non-monotone way, the deque no longer works; segment trees or other DP optimisations (divide and conquer, convex hull trick, in Dynamic programming III) take over.

            **Why shortest-sum pops from the front for good.** Once start s pairs with end j, any later end j′ > j gives a longer subarray from s, so s can never improve the best. Removing it is safe even though P[j′] − P[s] might also be ≥ k.

            **Counting subarrays.** For "count subarrays with max − min ≤ limit", for each hi the valid starts are exactly lo … hi, so add hi − lo + 1. The total fits in 64 bits: at most n(n + 1)/2.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 7. Queue simulations ═══════════════════════════════ */

export const queueSimulations: Page = {
  id: 'queue-simulations',
  title: 'Queue simulations',
  summary: 'When the rules say "go to the back of the line": tickets, round-robin scheduling, two parties banning each other, priorities at a printer, and rot spreading in waves.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `
        Many problems describe a line of people or jobs: "the front one does something, then goes to the back". **Simulate it with a queue exactly as written**. Then ask whether counting can replace the simulation.
      `,
    },
    {
      t: 'why',
      problem: 'One processor core, many apps. If it finished each task completely, one long task would freeze your phone.',
      first: 'Finish the short tasks first and leave the long ones for later.',
      hurts: 'You often do not know how long a task will take. And if short ones keep arriving, a long one may never run.',
      idea: 'Give everyone a small slice, then send them **to the back of the line**. The story is already a queue, so play it as told.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Time slice q', md: 'The longest time one task may run in one turn.' },
        { term: 'Round-robin', md: 'Taking turns in a fixed order, again and again.' },
        { term: 'Round', md: 'One pass in which everybody still waiting gets one turn.' },
        { term: 'Simulation', md: 'A program that acts out the rules step by step.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-scene-apps',
      caption: 'The chat message is finished at time 9 in the first way, at time 3 in the second.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does the story say, step by step?', md: '"The first one does something, then goes to the back or leaves." I do not need an idea yet, only care.' },
        { ask: 'What must I know about each one?', md: 'Who it is and what is still missing. So the queue holds pairs: app and units left.' },
        { ask: 'When am I finished?', md: 'When the line is empty, or when the person I ask about has left.' },
        { ask: 'Is playing it out fast enough?', md: 'Each turn is one step. With 5 apps and small numbers, yes. With a billion units, no.' },
        { ask: 'So what is the method?', md: 'First **simulate with a queue**. If numbers are huge, look for what repeats in every round and **count** it instead.' },
      ],
    },
    {
      t: 'steps',
      title: 'Round-robin with slices of 2: A needs 3, B needs 2, C needs 4',
      items: [
        { title: 'A runs 2', md: '1 left. A goes to the back. Clock: 2.' },
        { title: 'B runs 2', md: 'Finished at 4. It does not go back.' },
        { title: 'C runs 2', md: '2 left, to the back. Clock: 6.' },
        { title: 'A runs 1', md: 'Finished at 7. A turn may be shorter than the slice.' },
        { title: 'C runs 2', md: 'Finished at 9.' },
      ],
    },
    {
      t: 'md',
      md: `**First exact, then fast.** Write the story as queue moves. That gives a correct answer. Only then ask whether the numbers can be huge. For a billion tickets, one step per ticket is too slow, and you should count whole rounds.`,
    },
    {
      t: 'viz',
      algo: 'que-round-robin',
      ask: [{ at: 'back', nth: 2, q: 'que-q-ask-rr' }],
      caption: 'Each turn runs the front for at most q units. Unfinished processes wait again behind everyone else.',
    },
    {
      t: 'idea',
      md: '**Write the rule as queue moves: take the front, act, maybe put it back.** Then check the cost: if it is one step per ticket, per unit or per second, look for a formula.',
      points: ['round-robin: a turn uses min(q, left)', 'tickets: count min(t[i], t[k]) instead of simulating', 'many waves at once: start the queue with every source'],
    },
    {
      t: 'code',
      title: 'Round-robin finish times',
      code: {
        cpp: `vector<long long> roundRobin(const vector<int>& burst, int q) {
    queue<pair<int, int>> ready; vector<long long> fin(burst.size());
    for (int i = 0; i < (int)burst.size(); i++) ready.push({i, burst[i]});
    long long clock = 0;
    while (!ready.empty()) {
        auto [i, left] = ready.front(); ready.pop();
        int r = min(q, left); clock += r;
        if (left > r) ready.push({i, left - r}); else fin[i] = clock;
    }
    return fin;
}`,
        java: `long[] roundRobin(int[] burst, int q) {
    ArrayDeque<int[]> ready = new ArrayDeque<>(); long[] fin = new long[burst.length];
    for (int i = 0; i < burst.length; i++) ready.addLast(new int[]{i, burst[i]});
    long clock = 0;
    while (!ready.isEmpty()) {
        int[] p = ready.pollFirst(); int r = Math.min(q, p[1]); clock += r;
        if (p[1] > r) { p[1] -= r; ready.addLast(p); } else fin[p[0]] = clock;
    }
    return fin;
}`,
        python: `def round_robin(burst, q):
    ready, fin, clock = deque(enumerate(burst)), [0] * len(burst), 0
    while ready:
        i, left = ready.popleft()
        r = min(q, left); clock += r
        if left > r: ready.append((i, left - r))
        else: fin[i] = clock
    return fin`,
        js: `function roundRobin(burst, q) {
  const id = burst.map((_, i) => i), left = [...burst], fin = [];
  let head = 0, clock = 0;
  while (head < id.length) {
    const i = id[head], l = left[head++], r = Math.min(q, l);
    clock += r;
    if (l > r) { id.push(i); left.push(l - r); } else fin[i] = clock;
  }
  return fin;
}`,
        c: `/* id[] and left[] form a ring of n cells */
while (size) {
    int i = id[head], l = left[head]; head = (head + 1) % n; size--;
    int r = l < q ? l : q; clock += r;
    if (l > r) { int b = (head + size++) % n; id[b] = i; left[b] = l - r; }
    else fin[i] = clock;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Simulate, then count

        Buying tickets one at a time is a queue, but the answer comes from rounds: person k finishes in round t[k].
      `,
    },
    {
      t: 'viz',
      algo: 'que-tickets',
      caption: 'Leaving never changes the order of the others, so the line goes round in rounds. Count per person instead of per ticket.',
    },
    {
      t: 'md',
      md: `
        ## Two queues, one duel at a time

        Senators of two parties act in turn and ban opponents. The one who acts first bans the opponent who would act soonest, then waits for the next round.
      `,
    },
    {
      t: 'viz',
      algo: 'que-senate',
      caption: 'Re-queue the winner at position + n: its turn in the next round, behind everyone of this round.',
    },
    {
      t: 'md',
      md: `
        ## Waves from many sources

        Rot spreads one step per minute from every rotten orange at once. Put all of them in the queue first: the queue then serves minute 0, minute 1, and so on.
      `,
    },
    {
      t: 'viz',
      algo: 'que-rotting',
      caption: 'Multi-source BFS. Mark an orange rotten when it is enqueued, so it enters only once.',
    },
    {
      t: 'viz',
      algo: 'que-printer',
      caption: 'A job goes to the back if a more urgent one waits. With priorities 1 to 9, counts make the check O(1).',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Buying tickets',
          ask: 'People want 2, 3 and 1 tickets and buy one per turn. When is the first person finished?',
          work: ['Round 1: three turns. Left: 1, 2, 0.', 'Turn 4: the first person buys the last one.'],
          answer: 'after 4 turns',
        },
        {
          title: 'Rotten oranges',
          ask: 'A row: rotten, fresh, fresh, rotten, fresh. After how many minutes are all rotten?',
          work: ['Both rotten ones start at the same time.', 'Minute 1: the 2nd, 3rd and 5th.'],
          answer: '1 minute',
        },
        {
          title: 'Slices of 3',
          ask: 'A needs 4, B needs 3. When are they finished?',
          work: ['A runs 3 (time 3), 1 left.', 'B runs 3 and is finished at 6.', 'A runs 1.'],
          answer: 'B at 6, A at 7',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Operating systems', md: 'Round-robin is a classic way to share a processor among tasks.' },
        { place: 'Games', md: 'Turn order in a board game is a queue: play, then go to the back.' },
        { place: 'Spreading', md: 'Fire, rot or rumours that move one step per minute from many places at once.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'A clean way to start',
      md: 'Decide what one queue entry is (a person, a process, a cell with its time) and what one turn does. If you can say both in one sentence, the code writes itself.',
    },
    {
      t: 'check',
      ids: ['que-q-ask-rr', 'que-q-tickets', 'que-q-tickets-why', 'que-q-senate', 'que-q-rotting', 'que-q-multi-source', 'que-q-printer', 'que-q-rr-quantum'],
    },
    {
      t: 'deeper',
      title: 'Schedulers, BFS and when simulation is too slow',
      blocks: [
        {
          t: 'md',
          md: `
            **Real schedulers.** Round-robin bounds how long any ready process waits: at most (n − 1) × q before its next turn. A big q behaves like first-come-first-served; a tiny q wastes time on context switches. Linux's CFS replaced plain queues with a red-black tree ordered by virtual runtime, but the time slice idea remains.

            **Multi-source BFS** is the rotting-oranges trick in general: distance to the nearest of many sources (nearest hospital, nearest gate, nearest 0 in a matrix). One BFS from all sources together is O(V + E); one BFS per source is O(S·(V + E)).

            **When to stop simulating.** Count the steps of the simulation with the largest inputs. Tickets: up to Σ t[i] ≈ 2·10¹⁴ steps: count instead. Round-robin: Σ ⌈b/q⌉ turns, fine when that is a few million. Printer: with priorities 1 to 9, each priority level is printed within one trip round the queue: about 9n steps. Senate: every duel bans one senator: n steps.

            **The senate's greedy.** Banning the next opponent to act is never worse than banning a later one: the next one would act first and could ban one of yours. An exchange argument makes this precise.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 8. Cheatsheet ═══════════════════════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Queues and deques cheatsheet',
  summary: 'How to spot a queue or deque problem, the templates to write from memory, and the costs.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
        ## If the problem says X, think Y

        | the problem says | think |
        |---|---|
        | serve in arrival order, oldest first | a queue |
        | the last k items, recent requests | a queue or ring, drop from the front |
        | fixed capacity, reuse forever | circular buffer, head and size |
        | go to the back of the line, take turns | simulate with a queue, then try to count |
        | spreads one step at a time, from many places | multi-source BFS |
      `,
    },
    {
      t: 'md',
      md: `
        | the problem says | think |
        |---|---|
        | both ends: front or back | a deque |
        | max or min of every window | monotonic deque of indices |
        | shortest subarray with sum ≥ k, negatives | deque of prefix sums, rising |
        | longest window with max − min ≤ limit | two deques, falling and rising |
        | dp[i] from the best of the last k | DP plus a window maximum |
        | edge weights 0 and 1 | 0-1 BFS: front for 0, back for 1 |
      `,
    },
    {
      t: 'md',
      md: `
        ## Templates

        1. **Array queue**: enqueue a[tail++] = x; dequeue a[head++]; size tail − head.
        2. **Ring**: back (head + size) mod k; head = (head + 1) mod k; full when size = k.
        3. **Two stacks**: push to in; pour into out only when out is empty.
        4. **Window max**: pop back while a[back] ≤ a[i]; push i; pop front if ≤ i − k.
        5. **0-1 BFS**: relax; weight 0 → front, weight 1 → back.
      `,
    },
    {
      t: 'complexity',
      title: 'The whole chapter, one ledger',
      rows: [
        { op: 'enqueue / dequeue / front', time: 'O(1)', space: 'O(n)', note: 'array with head and tail, or a ring' },
        { op: 'circular queue and deque', time: 'O(1)', space: 'O(k)' },
        { op: 'queue from two stacks', time: 'O(1) amortised', space: 'O(n)', note: 'one dequeue can be O(n)' },
        { op: 'stack from one queue', time: 'push O(n), pop O(1)', space: 'O(n)' },
        { op: 'recent requests, first unique', time: 'O(n) total', space: 'O(n)' },
        { op: 'sliding window max / min', time: 'O(n)', space: 'O(k)' },
        { op: 'shortest subarray with sum ≥ k', time: 'O(n)', space: 'O(n)' },
        { op: 'longest / count windows within a limit', time: 'O(n)', space: 'O(n)' },
        { op: 'DP over the last k states', time: 'O(n)', space: 'O(n)' },
        { op: 'petrol pumps on a circle', time: 'O(n)', space: 'O(1)' },
        { op: '0-1 BFS', time: 'O(V + E)', space: 'O(V)' },
        { op: 'multi-source BFS on a grid', time: 'O(r·c)', space: 'O(r·c)' },
        { op: 'round-robin', time: 'O(n + Σ b/q)', space: 'O(n)' },
      ],
    },
    {
      t: 'check',
      ids: ['que-q-cheat-match', 'que-q-cheat-window', 'que-q-cheat-shift', 'que-q-cheat-ring', 'que-q-cheat-bfs', 'que-q-cheat-amortised'],
    },
    {
      t: 'deeper',
      title: 'The interview checklist',
      blocks: [
        {
          t: 'md',
          md: `
            Before you say "done" on a queue problem:

            - **Empty queue**: every dequeue and front is guarded.
            - **JavaScript**: no shift() on a big array; keep a head index or a ring.
            - **Python**: collections.deque, never list.pop(0).
            - **Indices, not values**, in a window deque: the front's index says when it expires.
            - **Full versus empty** in a ring: keep size, or leave one cell unused.
            - **Negative mod** in C, C++, Java and JavaScript: (i − 1 + k) % k.
            - **64-bit totals**: window sums, counts of subarrays, ticket times.
            - **Say the amortised argument**: each index enters once and leaves once.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 9. Chapter test ═══════════════════════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Queues and deques: chapter test',
  summary: 'Seventeen mixed questions from the whole chapter: traces, rings, amortised costs, window deques and simulations.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `
        Seventeen questions from every lesson, mixed. Answer from memory first, then read the explanation of any you miss and go back to that lesson.
      `,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'que-q-test-fifo', 'que-q-test-ring', 'que-q-test-ring-full', 'que-q-test-two-stacks', 'que-q-test-stack-queue',
        'que-q-test-deque', 'que-q-test-wmax', 'que-q-test-wmin', 'que-q-test-window-why', 'que-q-test-shortest',
        'que-q-test-limit', 'que-q-test-zero-one', 'que-q-test-tickets', 'que-q-test-rr', 'que-q-test-bfs',
        'que-q-test-pattern', 'que-q-test-cost',
      ],
    },
  ],
}
