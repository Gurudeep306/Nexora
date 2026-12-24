import type { Page } from '../../../types'

/* Dynamic programming III, lessons 6–9 (DP on DAGs and the three speed-ups), the cheatsheet and the chapter test. */

export const dagDp: Page = {
  id: 'dag-dp',
  title: 'DP on DAGs',
  summary: 'Every DP is a walk over a directed acyclic graph of states. On a real DAG, topological order is the fill order.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'A course plan: each subject takes some weeks, and some subjects need others first. Which chain of subjects, each one needing the one before, takes the longest? That chain decides how soon you can finish.',
    },
    {
      t: 'why',
      problem: 'Tasks depend on each other. You cannot start one before the ones it needs are done, and you want the longest chain, or the number of ways through.',
      first: 'Follow every chain from start to end and measure it.',
      hurts: 'Chains branch and meet again, so their number can double at each stage. The shared parts are measured over and over.',
      idea: 'Settle a task only when **everything before it** is settled. Then one number per task is enough, and each arrow is used once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Directed graph', md: 'Dots (nodes) joined by arrows (edges). An arrow from A to B says A comes before B.' },
        { term: 'Cycle', md: 'A path of arrows that leads back to where it started.' },
        { term: 'DAG', md: 'A directed graph with no cycle: a directed **acyclic** graph.' },
        { term: 'Topological order', md: 'A line-up of the nodes in which every arrow points forward.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-chains',
      caption: 'DSA lies on every chain. Count how often its weeks are added.',
    },
    {
      t: 'md',
      md: 'Let each task remember its own finish time. Then nothing is added twice.',
    },
    {
      t: 'steps',
      title: 'Three tasks: A 2 weeks, B 3 weeks, C 4 weeks. C needs A and B',
      items: [
        { title: 'A and B need nothing', md: 'They finish after 2 and 3 weeks.' },
        { title: 'C must wait for both', md: 'It can start only after the later one: week 3.' },
        { title: 'C finishes', md: '3 + 4 = 7 weeks. The longest chain is B, then C.' },
        { title: 'Why no cycle is allowed', md: 'If B also needed C, nobody could ever start. And with cycles, no fast method for longest simple paths is known.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-dag-longest',
      caption: 'Nodes are visited in topological order; each pushes its best value along its outgoing edges.',
      ask: [{ at: 'push', nth: 3, q: 'dp3-q-dag-d' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do all chains through DSA share?', md: 'Their first part: some longest way to reach DSA. It is the same for ML and for Web.' },
        { ask: 'What should each subject remember?', md: 'One number: the longest chain that ends with it.' },
        { ask: 'When is that number final?', md: 'When all subjects before it are final. So I must not take a subject too early.' },
        { ask: 'Is there always a subject I can take next?', md: 'Yes, if there is no circle. Someone always waits for nobody.' },
        { ask: 'So what is the method?', md: 'Go through the subjects in **topological order** and keep the best value of each. This is **DP on a DAG**.' },
      ],
    },
    {
      t: 'md',
      md: 'Topological order puts every edge forward. So when a node\'s turn comes, every edge into it has already been pushed, and its value is **final**. Pushing along edges (forward) and pulling over incoming edges (backward) give the same answer.',
    },
    {
      t: 'md',
      md: 'You don\'t have to sort first. A memoised search ways(u) recurses into u\'s successors: no cycle means the recursion always ends, and memo makes each node one real call. The recursion itself finishes nodes in reverse topological order.',
    },
    {
      t: 'steps',
      title: 'How many ways lead from A to D? Arrows: A→B, A→C, B→C, B→D, C→D',
      items: [
        { title: 'From D', md: 'We are there: 1 way.' },
        { title: 'From C', md: 'Only to D: 1 way.' },
        { title: 'From B', md: 'To C (1) or straight to D (1): 2 ways.' },
        { title: 'From A', md: 'To B (2) or to C (1): 3 ways. The answer of C was used twice and worked out once.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-dag-count',
      caption: 'A memo hit answers at once; each node is solved once, after all its successors.',
      ask: [{ at: 'finish', nth: 4, q: 'dp3-q-dag-count' }],
    },
    {
      t: 'idea',
      md: '**States are nodes, choices are edges.** Any DP whose states never lead back to themselves is a DAG, and its fill order is a topological order.',
      points: ['Longest or shortest path: max or min over incoming edges', 'Counting paths: sum over incoming edges', 'Cycles? Then it is a shortest-path problem (Dijkstra, Bellman–Ford), not plain DP'],
    },
    {
      t: 'code',
      title: 'Longest path in a DAG (Kahn order, then push)',
      code: {
        cpp: `long long longestPath(int n, const vector<vector<pair<int,int>>>& adj) {
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++) for (auto [v, w] : adj[u]) indeg[v]++;
    for (int u = 0; u < n; u++) if (!indeg[u]) order.push_back(u);
    for (size_t k = 0; k < order.size(); k++)
        for (auto [v, w] : adj[order[k]]) if (--indeg[v] == 0) order.push_back(v);
    vector<long long> best(n, 0);                    // a path may start anywhere
    for (int u : order)
        for (auto [v, w] : adj[u]) best[v] = max(best[v], best[u] + w);
    return *max_element(best.begin(), best.end());
}`,
        java: `long longestPath(int n, List<List<int[]>> adj) {
    int[] indeg = new int[n], order = new int[n]; int cnt = 0;
    for (int u = 0; u < n; u++) for (int[] e : adj.get(u)) indeg[e[0]]++;
    for (int u = 0; u < n; u++) if (indeg[u] == 0) order[cnt++] = u;
    for (int k = 0; k < cnt; k++)
        for (int[] e : adj.get(order[k])) if (--indeg[e[0]] == 0) order[cnt++] = e[0];
    long[] best = new long[n];                       // a path may start anywhere
    for (int k = 0; k < n; k++)
        for (int[] e : adj.get(order[k])) best[e[0]] = Math.max(best[e[0]], best[order[k]] + e[1]);
    long ans = 0;
    for (long b : best) ans = Math.max(ans, b);
    return ans;
}`,
        python: `def longest_path(n, adj):                         # adj[u] = [(v, w), ...]
    indeg = [0] * n
    for u in range(n):
        for v, w in adj[u]: indeg[v] += 1
    order = [u for u in range(n) if indeg[u] == 0]
    for u in order:                                  # the list grows as we go
        for v, w in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: order.append(v)
    best = [0] * n                                   # a path may start anywhere
    for u in order:
        for v, w in adj[u]:
            best[v] = max(best[v], best[u] + w)
    return max(best)`,
        js: `function longestPath(n, adj) {                     // adj[u] = [[v, w], ...]
  const indeg = new Array(n).fill(0);
  for (let u = 0; u < n; u++) for (const [v] of adj[u]) indeg[v]++;
  const order = [];
  for (let u = 0; u < n; u++) if (!indeg[u]) order.push(u);
  for (let k = 0; k < order.length; k++)
    for (const [v] of adj[order[k]]) if (--indeg[v] === 0) order.push(v);
  const best = new Array(n).fill(0);                 // a path may start anywhere
  for (const u of order)
    for (const [v, w] of adj[u]) best[v] = Math.max(best[v], best[u] + w);
  return Math.max(...best);
}`,
        c: `/* edges in CSR form: from u to to[e] with weight w[e], e in start[u] .. start[u + 1] - 1 */
long long longest_path(int n, const int *start, const int *to, const int *w,
                       int *indeg, int *order, long long *best) {
    int cnt = 0;
    for (int u = 0; u < n; u++) indeg[u] = 0, best[u] = 0;
    for (int e = 0; e < start[n]; e++) indeg[to[e]]++;
    for (int u = 0; u < n; u++) if (!indeg[u]) order[cnt++] = u;
    for (int k = 0; k < cnt; k++)
        for (int e = start[order[k]]; e < start[order[k] + 1]; e++)
            if (--indeg[to[e]] == 0) order[cnt++] = to[e];
    long long ans = 0;
    for (int k = 0; k < n; k++) {
        int u = order[k];
        for (int e = start[u]; e < start[u + 1]; e++)
            if (best[u] + w[e] > best[to[e]]) best[to[e]] = best[u] + w[e];
        if (best[u] > ans) ans = best[u];
    }
    return ans;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Counting paths overflows fast: a ladder of 64 diamonds has 2⁶⁴ paths. Problems ask for the count modulo 10⁹ + 7; reduce after every addition.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Cooking dinner', ask: 'Rice boils for 20 minutes. Cutting takes 10, and frying takes 15 and needs the cutting. Serving takes 5 and needs rice and frying. How soon can dinner be ready, with enough helpers?', work: ['Rice is done after 20. Frying is done after 10 + 15 = 25.', 'Serving waits for the later one: 25 + 5.'], answer: '30 minutes' },
        { title: 'A small spreadsheet', ask: 'Cell A uses B and C. Cell B uses C. In which order must they be worked out?', work: ['C uses nothing, so it goes first.', 'B needs only C. A needs both.'], answer: 'C, B, A' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Project plans', md: 'The longest chain is called the critical path. A delay on it delays the whole project.' },
        { place: 'Building software', md: 'Files are compiled in an order in which every needed part is ready.' },
        { place: 'Spreadsheets', md: 'Each cell is worked out after the cells it uses. A circle gives an error.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-dag-why', 'dp3-q-dag-cycle', 'dp3-q-dag-memo', 'dp3-q-dag-states', 'dp3-q-dag-order'] },
    {
      t: 'deeper',
      title: 'Every DP is a DAG',
      blocks: [
        {
          t: 'md',
          md: 'Draw one node per state and an edge from each state to the states it reads. A well-defined recurrence never reads itself, so the graph is acyclic, and "fill order" means "a topological order of this graph". Grid DP fills row by row, interval DP by length, bitmask DP by increasing mask: all three are topological orders. This is also why memoised recursion always works: the recursion is a depth-first search of the state DAG.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Topological order (Kahn)', time: 'O(V + E)', space: 'O(V)', note: 'also detects a cycle' },
            { op: 'Longest / shortest path in a DAG', time: 'O(V + E)', space: 'O(V)', note: 'negative weights are fine' },
            { op: 'Count paths', time: 'O(V + E)', space: 'O(V)', note: 'modulo a prime' },
          ],
        },
      ],
    },
  ],
}

export const monotonicQueueDp: Page = {
  id: 'monotonic-queue-dp',
  title: 'Monotonic queue optimisation',
  summary: 'When dp[i] takes the best of the last k values, a deque of falling values gives it in O(1), so O(n · k) becomes O(n).',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'A board of squares with points, some negative. You start on the first, end on the last, and may jump 1 to k squares at a time. The best score on square i is its points plus the best score among the k squares before it.',
    },
    {
      t: 'why',
      problem: 'Each new answer needs the **largest of the last k answers**. The DP is right, but finding that largest value takes most of the time.',
      first: 'For each square, look back over the last k scores and take the largest.',
      hurts: 'With 10⁵ squares and k = 1,000, that is 10⁸ looks. Moving one square on changes only two scores in the window, and we still read all of them again.',
      idea: 'Forget scores that can **never win again**. A newer score that is at least as high also stays longer, so the older one is useless.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Window', md: 'The last k squares. It slides one step right each time.' },
        { term: 'Deque', md: 'A queue that lets you remove from both ends.' },
        { term: 'Monotonic', md: 'Always going one way. Here the kept scores only fall from front to back.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-look-back',
      caption: 'Read the hint at each rise. Some days can never be the highest again.',
    },
    {
      t: 'md',
      md: 'Follow that hint: keep only the numbers that can still win.',
    },
    {
      t: 'steps',
      title: 'Keep only possible winners: scores 5, 2, 4 with a window of 3',
      items: [
        { title: '5 arrives', md: 'Keep it.' },
        { title: '2 arrives', md: 'It is lower, but 5 will leave first. 2 may win later, so keep both: 5 2.' },
        { title: '4 arrives', md: '2 is older and lower, so it can never win again. Drop it: 5 4.' },
        { title: 'Read the best', md: 'It is always at the front: 5.' },
        { title: 'When 5 becomes too old', md: 'It leaves at the front, and 4 is ready without any search.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-mono-queue',
      caption: 'The deque holds candidate squares, best first; old ones leave at the front, beaten ones at the back.',
      ask: [{ at: 'push', nth: 4, q: 'dp3-q-mq-score' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What is repeated each evening?', md: 'I read nearly the same days again. Only one is new, and only one has left.' },
        { ask: 'Can I just remember the highest?', md: 'Not alone. When it becomes too old, I need the next one, and I would have to search again.' },
        { ask: 'Which days can never be needed?', md: 'A day that is older and lower than another one. The newer one is better and stays longer.' },
        { ask: 'What do the remaining days look like?', md: 'From old to new they only fall. So the highest is always the oldest of them.' },
        { ask: 'So what is the method?', md: 'Drop beaten days at the back and old days at the front, and read the front. This is a **monotonic queue**.' },
      ],
    },
    {
      t: 'md',
      md: 'Why may a beaten square leave? If j < i and score[j] ≤ score[i], then i stays in the window **longer** than j and is at least as good. So j can never be the answer again. The deque keeps only squares that might still win, so their scores fall from front to back, and the front is the maximum.',
    },
    {
      t: 'idea',
      md: '**A sliding-window maximum inside a DP.** dp[i] = cost(i) + best of dp over a window that only slides right.',
      points: ['Pop the front while it is outside the window', 'Read the front: the best in the window', 'Pop the back while it is no better than the new value, then push'],
    },
    {
      t: 'code',
      title: 'dp[i] = a[i] + max(dp[i − k .. i − 1])',
      code: {
        cpp: `long long bestScore(const vector<int>& a, int k) {
    int n = a.size();
    vector<long long> dp(n);
    deque<int> dq;
    dp[0] = a[0]; dq.push_back(0);
    for (int i = 1; i < n; i++) {
        while (dq.front() < i - k) dq.pop_front();            // left the window
        dp[i] = a[i] + dp[dq.front()];
        while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();   // beaten
        dq.push_back(i);
    }
    return dp[n - 1];
}`,
        java: `long bestScore(int[] a, int k) {
    int n = a.length;
    long[] dp = new long[n];
    int[] dq = new int[n]; int h = 0, t = 0;
    dp[0] = a[0]; dq[t++] = 0;
    for (int i = 1; i < n; i++) {
        while (dq[h] < i - k) h++;                            // left the window
        dp[i] = a[i] + dp[dq[h]];
        while (t > h && dp[dq[t - 1]] <= dp[i]) t--;          // beaten
        dq[t++] = i;
    }
    return dp[n - 1];
}`,
        python: `from collections import deque
def best_score(a, k):
    n = len(a)
    dp = [0] * n
    dp[0] = a[0]; dq = deque([0])
    for i in range(1, n):
        while dq[0] < i - k: dq.popleft()            # left the window
        dp[i] = a[i] + dp[dq[0]]
        while dq and dp[dq[-1]] <= dp[i]: dq.pop()   # beaten
        dq.append(i)
    return dp[n - 1]`,
        js: `function bestScore(a, k) {
  const n = a.length, dp = new Array(n), dq = new Int32Array(n);
  let h = 0, t = 0;
  dp[0] = a[0]; dq[t++] = 0;
  for (let i = 1; i < n; i++) {
    while (dq[h] < i - k) h++;                              // left the window
    dp[i] = a[i] + dp[dq[h]];
    while (t > h && dp[dq[t - 1]] <= dp[i]) t--;            // beaten
    dq[t++] = i;
  }
  return dp[n - 1];
}`,
        c: `long long best_score(const int *a, int n, int k, long long *dp, int *dq) {
    int h = 0, t = 0;
    dp[0] = a[0]; dq[t++] = 0;
    for (int i = 1; i < n; i++) {
        while (dq[h] < i - k) h++;                            /* left the window */
        dp[i] = a[i] + dp[dq[h]];
        while (t > h && dp[dq[t - 1]] <= dp[i]) t--;          /* beaten */
        dq[t++] = i;
    }
    return dp[n - 1];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Store **indices** in the deque, not values: you need the index to know when a square has left the window. And read the front only after removing the old squares.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Highest of the last 3', ask: 'The readings are 4, 1, 3, 2, 5. What is the highest of the last 3, from the third reading on?', work: ['Keep 4 1, then 3 beats 1: 4 3. The front is 4.', '2 arrives, and 4 is too old: 3 2. The front is 3.', '5 beats both. The front is 5.'], answer: '4, 3, 5' },
        { title: 'Jumping for points', ask: 'Squares hold 1, −2, −5 and 4. You jump 1 or 2 squares. What is the best score at the end?', work: ['Scores: 1, then −2 + 1 = −1.', 'Third: −5 + the better of 1 and −1 = −4.', 'Last: 4 + the better of −1 and −4 = 3.'], answer: '3' },
        { title: 'How much work?', ask: '1,000 numbers pass through the queue. How many times is a number removed, at most?', work: ['Each number enters once.', 'It leaves once, at the front or at the back, or it stays to the end.'], answer: '1,000 times in all, however long the window is' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Prices', md: 'The highest price of the last 30 days, updated every day.' },
        { place: 'Sensors', md: 'The peak temperature of the last hour, with a new reading every second.' },
        { place: 'Speeding up a DP', md: 'Any rule that says "the best of the last k states".' },
      ],
    },
    { t: 'check', ids: ['dp3-q-mq-why', 'dp3-q-mq-order', 'dp3-q-mq-cost', 'dp3-q-mq-when', 'dp3-q-mq-fill'] },
    {
      t: 'deeper',
      title: 'Bounded knapsack and other windows',
      blocks: [
        {
          t: 'md',
          md: 'Bounded knapsack (item of weight w, value v, at most c copies) looks like dp[x] = max over t ≤ c of old[x − t·w] + t·v. Split the capacities by their remainder mod w; within one remainder class, write x = r + q·w and the expression becomes old[r + p·w] − p·v + q·v over p in [q − c, q]: a sliding window maximum. So the whole item costs O(W) instead of O(W · c). The window may also move by more than one step or have both ends move: it only needs both ends to move right.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Window maximum DP', time: 'O(n)', space: 'O(k)', note: 'each index pushed and popped once' },
            { op: 'Bounded knapsack, one item', time: 'O(W)', space: 'O(W)', note: 'one deque per remainder mod w' },
          ],
        },
      ],
    },
  ],
}

export const divideConquerDp: Page = {
  id: 'divide-conquer-dp',
  title: 'Divide and conquer optimisation',
  summary: 'When the best split point only moves right as i grows, compute the middle i first and let its split bound both halves: O(n²) per row becomes O(n log n).',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'Split an array into g groups, in order, to make the sum of (group total)² as small as possible. The plain DP tries every start j of the last group for every i: O(g · n²). For n = 10⁴ and g = 100 that is 10¹⁰.',
    },
    {
      t: 'why',
      problem: 'You split a list, in order, into g groups that should be as even as possible. For every prefix, the DP looks for the best place to **start the last group**.',
      first: 'For each prefix, try every starting place.',
      hurts: '10⁴ prefixes, 10⁴ starts and 100 groups make 10¹⁰ steps. Most of those starts are nowhere near the best one.',
      idea: 'As the prefix grows, the best start **never moves left**. So the best start of the middle prefix fences in the search for all the others.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Prefix i', md: 'The first i numbers.' },
        { term: 'opt(i)', md: 'The start of the last group that gives the best answer for prefix i.' },
        { term: 'Monotone', md: 'Moving in one direction only, or staying where it is.' },
        { term: 'Squared total', md: 'The cost of a group. It punishes big groups: 10² = 100, but 5² + 5² = 50.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-best-start',
      caption: 'Follow the marked cells from row to row. In which direction do they move?',
    },
    {
      t: 'md',
      md: 'The border never went back. See why, on the simplest list there is.',
    },
    {
      t: 'steps',
      title: 'Watch the start move: split 3 3 3 3 … into two groups',
      items: [
        { title: 'Prefix of 2 numbers', md: 'Best is 3 and 3. The last group starts at number 2.' },
        { title: 'Prefix of 4 numbers', md: 'Best is 6 and 6. The last group starts at number 3.' },
        { title: 'Prefix of 6 numbers', md: 'Best is 9 and 9. The last group starts at number 4.' },
        { title: 'Why it never goes back', md: 'A longer list makes the last group heavier. To even things out, its start can only move right or stay.' },
        { title: 'How that helps', md: 'Know the best start for prefix 4, and prefix 2 never looks beyond it, while prefix 6 never looks before it.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-divide-conquer',
      caption: 'Each row is solved middle first; the best j found there splits the search range for the two halves.',
      ask: [{ at: 'mid', nth: 4, q: 'dp3-q-dc-opt' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Which starts do I try for nothing?', md: 'For a long prefix, all those left of where a shorter prefix already had its best start.' },
        { ask: 'Can I use that from left to right?', md: 'Only a little. It gives a lower limit, but no upper one.' },
        { ask: 'Which prefix would give me both limits?', md: 'The one in the middle. Its best start is an upper limit for all shorter ones and a lower limit for all longer ones.' },
        { ask: 'And then?', md: 'Two smaller jobs of the same kind, each with a narrower search range.' },
        { ask: 'So what is the method?', md: 'Solve the middle first, then both halves inside their limits. This is the **divide and conquer optimisation**.' },
      ],
    },
    {
      t: 'md',
      md: 'Let **opt(i)** be the best start of the last group for prefix i. If opt(i) ≤ opt(i + 1) for every i, then solve i = mid first, scanning j in [optLo, optHi]. The left half needs only j ≤ opt(mid), the right half j ≥ opt(mid). Each level of the recursion scans about n values of j in total, and there are log n levels.',
    },
    {
      t: 'idea',
      md: '**Monotone split points.** dp[g][i] = min over j of dp[g − 1][j] + C(j, i), with opt(i) never moving left.',
      points: ['Holds when C satisfies the quadrangle inequality (true for squared sums)', 'One row costs O(n log n) instead of O(n²)', 'Rows (group counts) are filled one after another'],
    },
    {
      t: 'code',
      title: 'One row by divide and conquer',
      code: {
        cpp: `// prev = dp[g - 1], cur = dp[g]; cost(j, i) = cost of the group a[j..i-1]
void solve(int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = optLo;
    long long best = LLONG_MAX;
    for (int j = optLo; j <= min(mid - 1, optHi); j++) {
        long long c = prev[j] + cost(j, mid);
        if (c < best) { best = c; opt = j; }
    }
    cur[mid] = best;
    solve(lo, mid - 1, optLo, opt);
    solve(mid + 1, hi, opt, optHi);
}`,
        java: `// prev = dp[g - 1], cur = dp[g]; cost(j, i) = cost of the group a[j..i-1]
void solve(int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = optLo;
    long best = Long.MAX_VALUE;
    for (int j = optLo; j <= Math.min(mid - 1, optHi); j++) {
        long c = prev[j] + cost(j, mid);
        if (c < best) { best = c; opt = j; }
    }
    cur[mid] = best;
    solve(lo, mid - 1, optLo, opt);
    solve(mid + 1, hi, opt, optHi);
}`,
        python: `# prev = dp[g - 1], cur = dp[g]; cost(j, i) = cost of the group a[j..i-1]
def solve(lo, hi, opt_lo, opt_hi):
    if lo > hi: return
    mid = (lo + hi) // 2
    best, opt = float('inf'), opt_lo
    for j in range(opt_lo, min(mid - 1, opt_hi) + 1):
        c = prev[j] + cost(j, mid)
        if c < best: best, opt = c, j
    cur[mid] = best
    solve(lo, mid - 1, opt_lo, opt)
    solve(mid + 1, hi, opt, opt_hi)`,
        js: `// prev = dp[g - 1], cur = dp[g]; cost(j, i) = cost of the group a[j..i-1]
function solve(lo, hi, optLo, optHi) {
  if (lo > hi) return;
  const mid = (lo + hi) >> 1;
  let best = Infinity, opt = optLo;
  for (let j = optLo; j <= Math.min(mid - 1, optHi); j++) {
    const c = prev[j] + cost(j, mid);
    if (c < best) { best = c; opt = j; }
  }
  cur[mid] = best;
  solve(lo, mid - 1, optLo, opt);
  solve(mid + 1, hi, opt, optHi);
}`,
        c: `/* prev = dp[g - 1], cur = dp[g]; cost(j, i) = cost of the group a[j..i-1] */
void solve(int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = optLo;
    long long best = LLONG_MAX;
    int top = mid - 1 < optHi ? mid - 1 : optHi;
    for (int j = optLo; j <= top; j++) {
        long long c = prev[j] + cost(j, mid);
        if (c < best) { best = c; opt = j; }
    }
    cur[mid] = best;
    solve(lo, mid - 1, optLo, opt);
    solve(mid + 1, hi, opt, optHi);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Check that opt really is monotone before using this. A quick test: run the plain O(n²) DP on random small inputs and assert opt(i) ≤ opt(i + 1). If it fails, the fast version silently returns wrong answers.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Cut a short list', ask: 'Split 2, 5, 3, 4 into two groups in order. The cost is the sum of the squared totals. Where do you cut?', work: ['After 2: 4 + 144 = 148.', 'After 5: 49 + 49 = 98.', 'After 3: 100 + 16 = 116.'], answer: 'after 5, cost 98' },
        { title: 'Search ranges', ask: 'There are 100 prefixes. For prefix 50, the best start is 20. Where do you look for prefixes 25 and 75?', work: ['A shorter prefix never starts later: up to 20, and at most 25 anyway.', 'A longer prefix never starts earlier: from 20 on.'], answer: '1 to 20, and 20 to 75' },
        { title: 'How deep?', ask: 'Middle first, then the middles of the halves, and so on. How many rounds are needed for 1,000 prefixes?', work: ['Each round halves the pieces: 1,000, 500, 250 and so on.', '2 multiplied by itself 10 times is 1,024.'], answer: 'about 10' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Printing', md: 'Splitting a long document across printers, in page order, so that they finish at about the same time.' },
        { place: 'Grouping sorted data', md: 'Choosing class ranges, such as low, middle and high income, with the least spread in each.' },
        { place: 'Storage', md: 'Cutting an ordered list of records into blocks of nearly equal load.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-dc-cond', 'dp3-q-dc-cost', 'dp3-q-dc-ranges', 'dp3-q-dc-apply', 'dp3-q-dc-fill'] },
    {
      t: 'deeper',
      title: 'The quadrangle inequality, and Knuth\'s version',
      blocks: [
        {
          t: 'md',
          md: 'C satisfies the quadrangle inequality if C(a, c) + C(b, d) ≤ C(a, d) + C(b, c) for all a ≤ b ≤ c ≤ d: crossing intervals cost no more than nested ones. Then opt is monotone. For C(j, i) = (S[i] − S[j])² it holds, since the difference of the two sides is 2(S[b] − S[a])(S[d] − S[c]) ≥ 0 for non-negative numbers. Knuth\'s optimisation uses the same condition for interval DP, with opt[i][j − 1] ≤ opt[i][j] ≤ opt[i + 1][j], and turns O(n³) into O(n²).',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Plain partition DP', time: 'O(g · n²)', space: 'O(n)', note: 'two rows' },
            { op: 'Divide and conquer', time: 'O(g · n log n)', space: 'O(n)', note: 'opt monotone in i' },
            { op: 'Knuth (interval DP)', time: 'O(n²)', space: 'O(n²)', note: 'opt monotone in both ends' },
          ],
        },
      ],
    },
  ],
}

export const convexHullTrick: Page = {
  id: 'convex-hull-trick',
  title: 'Convex hull trick',
  summary: 'When dp[i] = min over j of (a value from j) × (a value from i) + more, each j is a line and each i a point. Keep only the lower envelope.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'Three taxi plans: ₹10 plus ₹9 per km, ₹30 plus ₹5 per km, ₹60 plus ₹2 per km. For a given trip, which is cheapest? And if 2 lakh trips come in, must you compare all the plans for each of them?',
    },
    {
      t: 'why',
      problem: 'Each new answer picks the cheapest of many earlier options, and every option behaves like a taxi plan: a fixed charge plus a rate times a number.',
      first: 'For each new answer, work out the cost of every earlier option.',
      hurts: '2 lakh answers with up to 2 lakh options each make about 2 × 10¹⁰ steps.',
      idea: 'As trips get longer, the winner only moves to **smaller rates**. So keep the plans in order, walk forward, and throw out plans that never win.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Line y = m·x + b', md: 'm is the rate (the slope) and b is the fixed charge (the intercept).' },
        { term: 'Lower envelope', md: 'The lowest line at each x, joined together. Only plans on it ever win.' },
        { term: 'Query', md: 'One question: which line is lowest at this x?' },
      ],
    },
    { t: 'viz', algo: 'dp3-taxi', caption: 'Look at the cheapest cell in each column as the trip gets longer.' },
    {
      t: 'md',
      md: 'The winner changes at exact distances, and you can work them out with one small equation each.',
    },
    {
      t: 'steps',
      title: 'Where does one plan overtake the next?',
      items: [
        { title: 'A and B', md: '10 + 9x equals 30 + 5x at x = 5. Beyond 5 km, B is cheaper.' },
        { title: 'B and C', md: '30 + 5x equals 60 + 2x at x = 10. Beyond 10 km, C is cheaper.' },
        { title: 'Add a plan D: ₹50 plus ₹4 per km', md: 'At 10 km it costs 90, but B and C cost 80. It is dearer everywhere else too.' },
        { title: 'Throw D away', md: 'It never wins, so no trip needs to look at it again.' },
      ],
    },
    {
      t: 'md',
      md: '**Now a DP.** A frog hops along stones of increasing height. Jumping from stone j to stone i costs (h_i − h_j)² + C, and the plain DP looks at every earlier stone. Expand the square, and each earlier stone turns into a taxi plan.',
    },
    {
      t: 'md',
      md: 'dp[i] = h_i² + C + min over j of ( **−2h_j** · h_i + **dp[j] + h_j²** ). For each j, the bracket is a line y = m·x + b with slope m = −2h_j and intercept b = dp[j] + h_j². Each i asks: which line is lowest at x = h_i?',
    },
    {
      t: 'viz',
      algo: 'dp3-cht-envelope',
      caption: 'Scanning x left to right, the lowest line changes only to smaller slopes, and some lines never win.',
      ask: [{ at: 'x', nth: 2, q: 'dp3-q-cht-low' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What is one plan, seen as a picture?', md: 'A straight line: it starts at the fixed charge and rises with the price per km.' },
        { ask: 'Which plans matter for a trip?', md: 'Only the lowest line at that distance.' },
        { ask: 'Can a line be thrown away for good?', md: 'Yes, if it is never the lowest anywhere. Plan D was one.' },
        { ask: 'What do the remaining lines look like?', md: 'They take turns. The farther the trip, the flatter the winning line, and it never changes back.' },
        { ask: 'So what is the method?', md: 'Keep only the lines that win somewhere, in order, and move along them as x grows. This is the **convex hull trick**.' },
      ],
    },
    {
      t: 'md',
      md: 'Here slopes fall as j grows (heights rise) and queries x rise. So keep the hull in a deque: drop the front line when the next one is lower at the current x (x never goes back), and before adding a line, drop the back line if it can no longer be lowest anywhere.',
    },
    {
      t: 'steps',
      title: 'Trips of 3, 7 and 12 km, in this order',
      items: [
        { title: '3 km', md: 'A costs 37, B costs 45. A is in front and stays.' },
        { title: '7 km', md: 'A costs 73, B costs 65. Drop A for good, since all later trips are longer.' },
        { title: '12 km', md: 'B costs 90, C costs 84. Drop B.' },
        { title: 'Count', md: 'Each plan is dropped at most once. With 2 lakh trips, the plans are still only walked through once.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-cht-run',
      caption: 'The hull keeps only lines that win somewhere; each line enters once and leaves at most once.',
      ask: [{ at: 'push', nth: 2, q: 'dp3-q-cht-dp' }],
    },
    {
      t: 'idea',
      md: '**Lines and points.** A transition min over j of (m_j · x_i + b_j) is a lower envelope query. With sorted slopes and sorted queries, the deque makes it O(1) amortised.',
      points: ['Line j: slope from j, intercept from dp[j]', 'Middle line is useless if the outer two meet before it matters', 'Unsorted queries: binary search the hull (O(log n)) or a Li Chao tree'],
    },
    {
      t: 'code',
      title: 'Frog with cost (h_i − h_j)² + C',
      code: {
        cpp: `long long frog(const vector<long long>& h, long long C) {
    int n = h.size();
    vector<long long> dp(n), M(n), B(n);
    auto val = [&](int j, long long x) { return M[j] * x + B[j]; };
    auto bad = [&](int a, int b, int c) {            // b never lowest between a and c
        return (__int128)(B[c] - B[a]) * (M[a] - M[b]) <= (__int128)(B[b] - B[a]) * (M[a] - M[c]); };
    vector<int> hull; int head = 0;
    dp[0] = 0; M[0] = -2 * h[0]; B[0] = h[0] * h[0]; hull.push_back(0);
    for (int i = 1; i < n; i++) {
        while (head + 1 < (int)hull.size() && val(hull[head + 1], h[i]) <= val(hull[head], h[i])) head++;
        dp[i] = h[i] * h[i] + C + val(hull[head], h[i]);
        M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
        while ((int)hull.size() - head >= 2 && bad(hull[hull.size() - 2], hull.back(), i)) hull.pop_back();
        hull.push_back(i);
    }
    return dp[n - 1];
}`,
        java: `// a·b ≤ c·d exactly, with 128-bit products
static boolean leq(long a, long b, long c, long d) {
    long h1 = Math.multiplyHigh(a, b), h2 = Math.multiplyHigh(c, d);
    return h1 != h2 ? h1 < h2 : Long.compareUnsigned(a * b, c * d) <= 0;
}
long frog(long[] h, long C) {
    int n = h.length;
    long[] dp = new long[n], M = new long[n], B = new long[n];
    int[] hull = new int[n]; int head = 0, sz = 0;
    M[0] = -2 * h[0]; B[0] = h[0] * h[0]; hull[sz++] = 0;
    for (int i = 1; i < n; i++) {
        while (head + 1 < sz && M[hull[head + 1]] * h[i] + B[hull[head + 1]] <= M[hull[head]] * h[i] + B[hull[head]]) head++;
        dp[i] = h[i] * h[i] + C + M[hull[head]] * h[i] + B[hull[head]];
        M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
        while (sz - head >= 2) {                     // is the back line never lowest?
            int a = hull[sz - 2], b = hull[sz - 1];
            if (leq(B[i] - B[a], M[a] - M[b], B[b] - B[a], M[a] - M[i])) sz--;
            else break;
        }
        hull[sz++] = i;
    }
    return dp[n - 1];
}`,
        python: `def frog(h, C):
    n = len(h)
    dp, M, B = [0] * n, [0] * n, [0] * n
    val = lambda j, x: M[j] * x + B[j]
    def bad(a, b, c):                                # b never lowest between a and c
        return (B[c] - B[a]) * (M[a] - M[b]) <= (B[b] - B[a]) * (M[a] - M[c])
    M[0], B[0] = -2 * h[0], h[0] * h[0]
    hull, head = [0], 0
    for i in range(1, n):
        while head + 1 < len(hull) and val(hull[head + 1], h[i]) <= val(hull[head], h[i]):
            head += 1
        dp[i] = h[i] * h[i] + C + val(hull[head], h[i])
        M[i], B[i] = -2 * h[i], dp[i] + h[i] * h[i]
        while len(hull) - head >= 2 and bad(hull[-2], hull[-1], i):
            hull.pop()
        hull.append(i)
    return dp[n - 1]`,
        js: `function frog(h, C) {                              // h: BigInt heights, C: BigInt
  const n = h.length, dp = new Array(n), M = new Array(n), B = new Array(n);
  const val = (j, x) => M[j] * x + B[j];
  const bad = (a, b, c) => (B[c] - B[a]) * (M[a] - M[b]) <= (B[b] - B[a]) * (M[a] - M[c]);
  dp[0] = 0n; M[0] = -2n * h[0]; B[0] = h[0] * h[0];
  const hull = [0]; let head = 0;
  for (let i = 1; i < n; i++) {
    while (head + 1 < hull.length && val(hull[head + 1], h[i]) <= val(hull[head], h[i])) head++;
    dp[i] = h[i] * h[i] + C + val(hull[head], h[i]);
    M[i] = -2n * h[i]; B[i] = dp[i] + h[i] * h[i];
    while (hull.length - head >= 2 && bad(hull[hull.length - 2], hull[hull.length - 1], i)) hull.pop();
    hull.push(i);
  }
  return dp[n - 1];
}`,
        c: `long long frog(const long long *h, int n, long long C, long long *dp, long long *M, long long *B, int *hull) {
    int head = 0, sz = 0;
    dp[0] = 0; M[0] = -2 * h[0]; B[0] = h[0] * h[0]; hull[sz++] = 0;
    for (int i = 1; i < n; i++) {
        while (head + 1 < sz && M[hull[head + 1]] * h[i] + B[hull[head + 1]] <= M[hull[head]] * h[i] + B[hull[head]]) head++;
        dp[i] = h[i] * h[i] + C + M[hull[head]] * h[i] + B[hull[head]];
        M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
        while (sz - head >= 2) {                     /* is the back line never lowest? */
            int a = hull[sz - 2], b = hull[sz - 1];
            if ((__int128)(B[i] - B[a]) * (M[a] - M[b]) <= (__int128)(B[b] - B[a]) * (M[a] - M[i])) sz--;
            else break;
        }
        hull[sz++] = i;
    }
    return dp[n - 1];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'The "useless line" test multiplies two differences of intercepts and slopes, which can pass 10¹⁸. Use 128-bit integers (`__int128` in C and C++), BigInt or BigInteger, or compare with care. A wrong pop here gives wrong answers on only a few large tests.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Two phone plans', ask: 'Plan 1 costs ₹99 for any number of calls. Plan 2 costs ₹2 per call. From how many calls on is plan 1 cheaper?', work: ['They are equal at 99 ÷ 2 = 49.5 calls.', 'At 49 calls plan 2 costs 98. At 50 it costs 100.'], answer: 'from 50 calls on' },
        { title: 'Is the middle plan useful?', ask: 'Plans cost 6 per km, 20 plus 4 per km, and 30 plus 1 per km. Does the middle one ever win?', work: ['The first and the third are equal at 6 km: both cost 36.', 'There the middle one costs 44. To beat the first it needs more than 10 km, and by then the third is far ahead.'], answer: 'no, throw it away' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Phone and electricity plans', md: 'Finding the cheapest plan for each amount of use.' },
        { place: 'Making things in batches', md: 'Each batch has a set-up cost, and the DP that plans the batches has this shape.' },
        { place: 'Graphics and geometry', md: 'The outer edge of a set of lines or points is a basic building block.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-cht-line', 'dp3-q-cht-useless', 'dp3-q-cht-sorted', 'dp3-q-cht-cost', 'dp3-q-cht-fill'] },
    {
      t: 'deeper',
      title: 'When the useless test is right, and Li Chao trees',
      blocks: [
        {
          t: 'md',
          md: 'Lines a, b, c with falling slopes. Line b is lowest somewhere only if it beats a before c beats a. Lines a and b meet at x = (b_b − b_a)/(m_a − m_b); a and c at (b_c − b_a)/(m_a − m_c). b is useless when the second is ≤ the first; cross-multiplying (both denominators are positive) gives the test in the code. If queries come in any order, binary search the hull for the segment containing x. If lines come in any slope order too, a Li Chao segment tree inserts a line and answers a minimum in O(log X) each.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Sorted slopes, sorted queries', time: 'O(n)', space: 'O(n)', note: 'deque' },
            { op: 'Sorted slopes, any queries', time: 'O(n log n)', space: 'O(n)', note: 'binary search on the hull' },
            { op: 'Any order', time: 'O(n log X)', space: 'O(X) or O(n log X)', note: 'Li Chao tree' },
          ],
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'DP III cheatsheet',
  summary: 'Every state and every speed-up of the chapter on one page, with when to use it and what it costs.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '**Unusual states**\n\n| Shape | State | Order | Cost |\n|---|---|---|---|\n| Bitmask | best[mask][last] | increasing mask | O(2ⁿ · n²) |\n| Subsets of subsets | best[mask] over submasks | increasing mask | O(3ⁿ) |\n| Sum over subsets | F[mask] | bit by bit | O(n · 2ⁿ) |\n| Digit DP | (place, tight, property) | left to right | O(L · states · 10) |\n| Tree | dp[node][flag] | post-order | O(n) |\n| Rerooting | down + up | post-order, then pre-order | O(n) |\n| DAG | dp[node] | topological | O(V + E) |',
    },
    {
      t: 'md',
      md: '**Faster transitions**\n\n| Transition looks like | Condition | Tool | Cost |\n|---|---|---|---|\n| max of dp over the last k | window slides right | monotonic deque | O(n) |\n| min over j of dp[j] + C(j, i) | opt(i) never moves left | divide and conquer | O(n log n) per row |\n| min over j of m_j · x_i + b_j | sorted slopes, sorted x | convex hull deque | O(n) |\n| same, any order | none | Li Chao tree | O(n log X) |',
    },
    {
      t: 'steps',
      title: 'Which one is it?',
      items: [
        { title: 'n ≤ 20 and "every item once"', md: 'A bitmask of used items, plus where you are.' },
        { title: 'Count numbers in [A, B]', md: 'Digit DP on B, minus digit DP on A − 1.' },
        { title: 'A tree, answer per subtree', md: 'Post-order DP; per root too: reroot.' },
        { title: 'O(n²) DP that is too slow', md: 'Window? Deque. Monotone split? Divide and conquer. A product of i and j terms? Lines.' },
      ],
    },
    {
      t: 'code',
      title: 'Bit tricks used in this chapter',
      code: {
        cpp: `bool has = (S >> i) & 1;                 // is i in S
int add = S | (1 << i), del = S & ~(1 << i);
int low = S & -S;                         // lowest set bit as a number
int idx = __builtin_ctz(S);               // its index (S > 0)
int cnt = __builtin_popcount(S);          // size of S
for (int sub = S; sub > 0; sub = (sub - 1) & S) { /* every non-empty subset */ }`,
        java: `boolean has = ((S >> i) & 1) == 1;       // is i in S
int add = S | (1 << i), del = S & ~(1 << i);
int low = S & -S;                         // lowest set bit as a number
int idx = Integer.numberOfTrailingZeros(S);   // its index (S > 0)
int cnt = Integer.bitCount(S);            // size of S
for (int sub = S; sub > 0; sub = (sub - 1) & S) { /* every non-empty subset */ }`,
        python: `has = (S >> i) & 1                        # is i in S
add, dele = S | (1 << i), S & ~(1 << i)
low = S & -S                              # lowest set bit as a number
idx = low.bit_length() - 1                # its index (S > 0)
cnt = bin(S).count('1')                   # size of S (S.bit_count() in 3.10+)
sub = S
while sub:                                # every non-empty subset
    sub = (sub - 1) & S`,
        js: `const has = (S >> i) & 1;                 // is i in S
const add = S | (1 << i), del = S & ~(1 << i);
const low = S & -S;                       // lowest set bit as a number
const idx = 31 - Math.clz32(low);         // its index (S > 0)
let cnt = 0; for (let x = S; x; x &= x - 1) cnt++;   // size of S
for (let sub = S; sub > 0; sub = (sub - 1) & S) { /* every non-empty subset */ }`,
        c: `int has = (S >> i) & 1;                   /* is i in S */
int add = S | (1 << i), del = S & ~(1 << i);
int low = S & -S;                         /* lowest set bit as a number */
int idx = __builtin_ctz(S);               /* its index (S > 0) */
int cnt = __builtin_popcount(S);          /* size of S */
for (int sub = S; sub > 0; sub = (sub - 1) & S) { /* every non-empty subset */ }`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'Write the slow DP first and keep it. Every speed-up in this chapter is easy to get subtly wrong, and comparing the fast version against the slow one on a thousand random small inputs finds the mistake in seconds.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: DP III',
  summary: 'Twenty questions from the whole chapter, mixed kinds.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Answer without looking back. Each explanation names the lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Dynamic programming III: chapter test',
      ids: [
        'dp3-t-bm-size', 'dp3-t-tsp', 'dp3-t-assign', 'dp3-t-sub', 'dp3-t-sos', 'dp3-t-digit', 'dp3-t-digit-range', 'dp3-t-tight',
        'dp3-t-tree', 'dp3-t-tree-state', 'dp3-t-diam', 'dp3-t-reroot', 'dp3-t-reroot-max', 'dp3-t-dag', 'dp3-t-dag-cycle', 'dp3-t-mq',
        'dp3-t-dc', 'dp3-t-cht-line', 'dp3-t-cht-cost', 'dp3-t-match',
      ],
    },
  ],
}
