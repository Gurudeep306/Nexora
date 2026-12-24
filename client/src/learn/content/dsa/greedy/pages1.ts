import type { Page } from '../../../types'

/* Greedy, lessons 1–4: the greedy choice, exchange arguments, intervals, reach problems. */

export const greedyChoice: Page = {
  id: 'greedy-choice',
  title: 'The greedy choice',
  summary: 'Make the best-looking move, never take it back, and prove that this is safe.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'A shopkeeper owes you ₹2,789. Without a second thought they reach for a ₹2,000 note, then ₹500, then ₹200… They never go back and change a note. Do they always hand over the fewest notes?',
    },
    {
      t: 'why',
      title: 'Why this chapter exists',
      problem: 'Many problems ask for the best of a huge number of plans: the fewest notes, the most meetings, the least waiting. You have to build that plan from many small decisions.',
      first: 'List every possible plan, measure each one, and keep the best.',
      hurts: 'The number of plans explodes. Just 20 yes-or-no decisions make over 10 lakh plans, and 40 make over a lakh crore.',
      idea: 'Look for a rule that settles **one decision at a time**, for good. If the rule is right, you build a single plan, and it is already the best one.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Plan', md: 'One complete set of decisions, such as the exact notes handed over.' },
        { term: 'Optimal', md: 'The best possible. No other plan beats it, though another may tie with it.' },
        { term: 'Greedy', md: 'Taking what looks best at this moment, without looking further ahead.' },
        { term: 'Safe choice', md: 'A choice that still leaves some optimal plan open to you.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-pay-plans',
      caption: 'This is the obvious way: list every pile. Watch where the winner sits in the list.',
    },
    {
      t: 'md',
      md: '**The road through this chapter.** First the idea itself, then the tool that proves a greedy rule right (exchange arguments). Then the famous families: meetings, jumps and fuel, joining the smallest, and one-pass scans. The last lesson shows greedy going wrong, so you learn when not to trust it.',
    },
    {
      t: 'steps',
      title: 'Pay ₹380 by hand',
      items: [
        { title: 'Look at the whole amount', md: '₹500 is too big, so it cannot help. ₹200 is the largest note that fits.' },
        { title: 'Hand over ₹200', md: '₹180 is still owed. The same question comes back, with a smaller number.' },
        { title: 'Hand over ₹100, then ₹50, ₹20 and ₹10', md: 'The amount owed goes 180, 80, 30, 10, 0.' },
        { title: 'Count', md: 'Five notes. At no point did you go back and change one.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-coins',
      caption: 'Watch the amount still owed. Each step takes the largest note that fits.',
      ask: [{ at: 'skip', nth: 1, q: 'gr-q-next-note' }],
    },
    {
      t: 'md',
      md: 'That is a **greedy algorithm**: at every step it makes the choice that looks best right now, and it never undoes a choice. It is usually very fast, often just a sort and one pass.\n\nThe catch: "looks best now" is not always best overall. With Indian notes the shopkeeper is right. With notes of ₹1, ₹3 and ₹4, paying ₹6 greedily gives 4 + 1 + 1, but 3 + 3 uses fewer.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What makes listing slow?', md: 'Every note is a new question, and the answers multiply. We want to answer one question for good.' },
        { ask: 'Which question first?', md: 'Look at the best pile above. It used the biggest note that fits. Could a best pile do without it?' },
        { ask: 'What if I refuse the ₹50?', md: 'Without the ₹50, you need ₹20s and ₹10s to cover those 50 rupees. That is at least three notes instead of one.' },
        { ask: 'So what is the method?', md: 'Take the biggest note that fits, never take it back, and ask the same question about the rest. Choosing like this is called **greedy**.' },
      ],
    },
    {
      t: 'idea',
      md: 'A greedy algorithm makes the **locally best choice** at each step and never takes it back.',
      points: ['Fast: usually a sort plus one pass', 'Correct only if you can show the choice is safe', 'Safe means: some best answer starts with this same choice'],
    },
    {
      t: 'steps',
      title: 'How to build one',
      items: [
        { title: 'Find the choice', md: 'What is the one decision to make first? The largest note, the smallest cookie, the meeting that ends first.' },
        { title: 'Prove it is safe', md: 'Show that some best answer makes the same choice (lessons 2 and 3 give the tools).' },
        { title: 'Repeat on what is left', md: 'After the choice, the rest is the same kind of problem, only smaller.' },
      ],
    },
    {
      t: 'md',
      md: 'Another example. Children want cookies; child i is happy with a cookie of size at least `g[i]`. Each child gets at most one cookie. How many children can be made happy?',
    },
    {
      t: 'steps',
      title: 'Three children need 1, 2 and 3. The cookies are 1, 1 and 2',
      items: [
        { title: 'Start with the easiest child', md: 'Need 1, cookie 1: happy.' },
        { title: 'Next cookie: 1', md: 'The next child needs 2. Everyone after needs even more, so this cookie helps nobody. Leave it.' },
        { title: 'Next cookie: 2', md: 'It fits the child who needs 2: happy.' },
        { title: 'No cookies left', md: 'Two happy children. The child who needs 3 could never be served, because no cookie is that big.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-cookies',
      caption: 'Both lists are sorted. A cookie that is too small for the least greedy child is useless to everyone.',
      ask: [{ at: 'cmp', nth: 1, q: 'gr-q-cookies-count' }],
    },
    {
      t: 'code',
      title: 'Assign cookies: sort both, two pointers',
      code: {
        cpp: `int contentChildren(vector<int> g, vector<int> s) {
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());
    size_t i = 0;                       // next child to satisfy
    for (size_t j = 0; j < s.size() && i < g.size(); j++)
        if (s[j] >= g[i]) i++;          // smallest cookie that is enough
    return (int)i;
}`,
        java: `static int contentChildren(int[] g, int[] s) {
    Arrays.sort(g);
    Arrays.sort(s);
    int i = 0;                          // next child to satisfy
    for (int j = 0; j < s.length && i < g.length; j++)
        if (s[j] >= g[i]) i++;          // smallest cookie that is enough
    return i;
}`,
        python: `def content_children(g, s):
    g.sort()
    s.sort()
    i = 0                               # next child to satisfy
    for size in s:
        if i < len(g) and size >= g[i]:
            i += 1                      # smallest cookie that is enough
    return i`,
        js: `function contentChildren(g, s) {
  g.sort((a, b) => a - b);
  s.sort((a, b) => a - b);
  let i = 0;                            // next child to satisfy
  for (let j = 0; j < s.length && i < g.length; j++)
    if (s[j] >= g[i]) i++;              // smallest cookie that is enough
  return i;
}`,
        c: `int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}
int content_children(int *g, int n, int *s, int m) {
    qsort(g, n, sizeof(int), cmp);
    qsort(s, m, sizeof(int), cmp);
    int i = 0;                          /* next child to satisfy */
    for (int j = 0; j < m && i < n; j++)
        if (s[j] >= g[i]) i++;          /* smallest cookie that is enough */
    return i;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Most greedy bugs are in the **sort**: the wrong key, the wrong direction, or a tie broken the wrong way. Say the order out loud before you code it.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Boats', ask: 'People weigh 40, 60, 70 and 80 kg. A boat holds 120 kg and at most two people. How many boats?', work: ['Take the heaviest, 80. The lightest, 40, fits with them: 120.', 'Next heaviest is 70. The lightest left is 60, and 130 is too much, so 70 goes alone.', '60 goes alone.'], answer: '3 boats' },
        { title: 'Pocket money', ask: 'You have ₹100. Pens cost ₹40, ₹10, ₹30, ₹25 and ₹50. How many can you buy?', work: ['Each pen counts the same, so the cheapest one always leaves the most money.', 'Buy 10, 25 and 30. That is ₹65, and ₹35 is left.', 'The next pen costs ₹40, which is too much.'], answer: '3 pens' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Billing counters', md: 'A cashier gives change this way without thinking about it.' },
        { place: 'File compression', md: 'ZIP files use Huffman codes, which are built by a greedy rule. You meet it in lesson 5.' },
        { place: 'Road and cable networks', md: 'The cheapest set of links that joins every town can be built greedily, shortest safe link first.' },
      ],
    },
    { t: 'check', ids: ['gr-q-greedy-def', 'gr-q-safe-choice', 'gr-q-cookie-waste', 'gr-q-notes-count'] },
    {
      t: 'deeper',
      title: 'Why greedy can be trusted here: the two properties',
      blocks: [
        {
          t: 'md',
          md: 'A greedy algorithm is correct when the problem has two properties.\n\n- **Greedy choice property.** There is an optimal answer that contains the greedy choice. So making it never closes the door on the best answer.\n- **Optimal substructure.** After the choice, an optimal answer to the remaining problem, plus the choice, is optimal for the whole problem.\n\nTogether they give a proof by induction on the size of the problem: the first choice is safe, and the rest is solved optimally by the same rule.',
        },
        {
          t: 'md',
          md: '**Cookies.** Let child 1 be the least greedy and cookie c the smallest with size ≥ g₁. Take any optimal assignment O.\n\n1. If child 1 gets nothing in O, either c is unused (give it to child 1: one more happy child, impossible since O is optimal, so this case cannot happen with c free) or c belongs to some child k; move c to child 1. The count is unchanged.\n2. If child 1 gets a cookie d ≠ c, then d ≥ c (c is the smallest that works). If c is free, swap d for c. If c belongs to child k, swap their cookies: child k now has d ≥ c ≥ gₖ, still happy.\n\nIn every case we reach an optimal assignment where child 1 gets c. Cookies smaller than c fit no child at all, since every child is at least as greedy as child 1.',
        },
        {
          t: 'md',
          md: '**Indian notes.** For notes 1, 2, 5, 10, 20, 50, 100, 200, 500, 2000, an optimal payment uses at most one 1, at most two 2s (three 2s = 5 + 1), never 2 + 2 + 1 (that is a 5), at most one 5, and so on for each decade, and at most three 500s with no 200 + 200 + 100 pattern. Checking each group shows that the notes below any value always add up to less than that value. So whenever the amount is at least a note, the optimal payment must contain that note, which is exactly the greedy choice. A coin system with this property is called **canonical**; lesson 7 shows how to test one.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Fewest notes (fixed list of k notes)', time: 'O(k + answer)', space: 'O(1)' },
            { op: 'Assign cookies', time: 'O(n log n + m log m)', space: 'O(1) extra', note: 'the sorts dominate' },
          ],
        },
      ],
    },
  ],
}

export const exchangeArguments: Page = {
  id: 'exchange-arguments',
  title: 'Exchange arguments',
  summary: 'Prove a greedy order is best: any other order has a pair you can swap without making things worse.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'Five people queue at one photocopier, needing 6, 2, 8, 1 and 4 minutes. Each person waits until everyone ahead is done. In what order should they go so that the waiting, added over all five, is smallest?',
    },
    {
      t: 'why',
      problem: 'You have a set of jobs and one machine. The total work is fixed, but the **order** decides how long people wait.',
      first: 'Try every order, add up the waiting for each, and pick the smallest.',
      hurts: '5 people can stand in 120 orders. 10 people already have over 36 lakh, and 20 people have more orders than any computer can try.',
      idea: 'Don\'t compare whole queues. Compare **two neighbours**. If swapping them always helps when they stand the wrong way round, you know what the best queue must look like.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Waiting time', md: 'The minutes a person stands in the queue before their own job starts.' },
        { term: 'Deadline', md: 'The time by which a job should be finished.' },
        { term: 'Lateness', md: 'How far past its deadline a job finishes. A job on time has lateness 0 here.' },
        { term: 'Exchange', md: 'Swapping one piece of a plan for another, to see whether the plan gets worse.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-queue-orders',
      caption: 'Compare the total of each queue. What do the good queues have in front?',
    },
    {
      t: 'md',
      md: 'Six orders are easy to check. For 20 people it is hopeless, so look at only two of them.',
    },
    {
      t: 'steps',
      title: 'Feel it with two people: jobs of 5 and 1 minutes',
      items: [
        { title: 'Long job first', md: 'The 5-minute person waits 0. The 1-minute person waits 5. Total waiting: 5.' },
        { title: 'Short job first', md: 'The 1-minute person waits 0. The 5-minute person waits 1. Total waiting: 1.' },
        { title: 'What changed?', md: 'The copier works 6 minutes either way. Only the waiting moved, from 5 down to 1.' },
        { title: 'Everyone else', md: 'People ahead of the pair wait as before. People behind also wait as before, since the pair still takes 6 minutes. So the swap touches only these two.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-exchange',
      caption: 'Find a longer job right before a shorter one and swap them. Watch the total wait only ever go down.',
      ask: [{ at: 'find', nth: 2, q: 'gr-q-swap-gain' }],
    },
    {
      t: 'md',
      md: 'Swapping neighbours a then b (with a > b) changes only those two: b starts a minutes earlier and a starts b minutes later. The total drops by a − b. So **any order with a long job before a short one can be improved**, and the only order that cannot is shortest first.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Must I compare whole queues?', md: 'There are too many. A smaller question is easier: what does one small change do?' },
        { ask: 'What is the smallest change?', md: 'Swap two people who stand next to each other. Nobody else notices it.' },
        { ask: 'Does the swap help?', md: 'With a 6 before a 2, it saves 4 minutes. A long job before a short one always loses time.' },
        { ask: 'What does that say about the best queue?', md: 'It cannot contain a long job right before a short one. Only the sorted queue is like that. Proving a rule by such a swap is an **exchange argument**.' },
      ],
    },
    {
      t: 'idea',
      md: 'An **exchange argument**: take any best answer that differs from greedy, swap one piece towards the greedy answer, and show it gets no worse.',
      points: ['Usually the swap is of two neighbours', 'Repeat until the answer equals greedy', 'So greedy is as good as the best'],
    },
    {
      t: 'code',
      title: 'Smallest total waiting: shortest job first',
      code: {
        cpp: `long long totalWait(vector<long long> d) {
    sort(d.begin(), d.end());           // shortest first
    long long wait = 0, clock = 0;
    for (long long x : d) {
        wait += clock;                  // this job waited until now
        clock += x;
    }
    return wait;
}`,
        java: `static long totalWait(long[] d) {
    Arrays.sort(d);                     // shortest first
    long wait = 0, clock = 0;
    for (long x : d) {
        wait += clock;                  // this job waited until now
        clock += x;
    }
    return wait;
}`,
        python: `def total_wait(d):
    d = sorted(d)                       # shortest first
    wait = clock = 0
    for x in d:
        wait += clock                   # this job waited until now
        clock += x
    return wait`,
        js: `function totalWait(d) {
  d = [...d].sort((a, b) => a - b);     // shortest first
  let wait = 0, clock = 0;
  for (const x of d) {
    wait += clock;                      // this job waited until now
    clock += x;
  }
  return wait;
}`,
        c: `int cmpll(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}
long long total_wait(long long *d, int n) {
    qsort(d, n, sizeof(long long), cmpll);   /* shortest first */
    long long wait = 0, clock = 0;
    for (int i = 0; i < n; i++) {
        wait += clock;                  /* this job waited until now */
        clock += d[i];
    }
    return wait;
}`,
      },
    },
    {
      t: 'md',
      md: 'The same tool works with deadlines. Each job has a length and a deadline; lateness is how far past its deadline a job ends. To make the **worst** lateness smallest, run jobs in order of deadline.',
    },
    {
      t: 'steps',
      title: 'Two tasks: A takes 2 hours, due at 6. B takes 3 hours, due at 3',
      items: [
        { title: 'A first, because it is shorter', md: 'A ends at 2. B ends at 5, which is 2 hours late.' },
        { title: 'B first, because it is due first', md: 'B ends at 3, on time. A ends at 5, on time.' },
        { title: 'What we learn', md: 'Shortest first was the right order for waiting, but not for lateness. A new goal needs its own swap test.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-lateness',
      caption: 'Jobs run one after another by deadline. A job\'s finishing cell is marked as a fault when it ends past its deadline.',
      ask: [{ at: 'run', nth: 1, q: 'gr-q-lateness-predict' }],
    },
    {
      t: 'md',
      md: 'When a job takes one hour and pays only if done by its deadline, sort by profit instead and put each job in the latest free hour that still meets its deadline.',
    },
    { t: 'viz', algo: 'gr-job-seq', caption: 'Rich jobs first. Each takes the latest hour it can, leaving early hours for tight deadlines.' },
    {
      t: 'callout',
      kind: 'interview',
      md: 'Interviewers often ask "why does your sort order work?" Answer with the swap: "if two neighbours were the other way round, swapping them changes the cost by this much, which is never negative."',
    },
    {
      t: 'examples',
      items: [
        { title: 'Largest number', ask: 'Join 9, 34 and 3 into the largest possible number.', work: ['Compare neighbours by joining them both ways.', '343 against 334: 34 goes before 3.', '934 against 349: 9 goes before 34.'], answer: '9343' },
        { title: 'Two tasks, one fee', ask: 'Each hour of waiting costs task A ₹2 and task B ₹9. A takes 1 hour, B takes 3. Who goes first?', work: ['A first: B waits 1 hour, which costs ₹9.', 'B first: A waits 3 hours, which costs ₹6.', 'The swap compares fee × length across the pair: 9 × 1 against 2 × 3.'], answer: 'B first, for ₹6' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Operating systems', md: 'Running the shortest job first gives the least average waiting time. Real systems must guess the lengths, because they are not known in advance.' },
        { place: 'Real-time systems', md: 'Running the task with the earliest deadline first is a standard scheduling rule.' },
        { place: 'Your own exam week', md: 'Working in order of deadline keeps the worst delay as small as it can be.' },
      ],
    },
    { t: 'check', ids: ['gr-q-spt-why', 'gr-q-edf-key', 'gr-q-concat-order', 'gr-q-job-slot', 'gr-q-exchange-steps'] },
    {
      t: 'deeper',
      title: 'Full proofs: shortest first, earliest deadline, comparator sorts',
      blocks: [
        {
          t: 'derive',
          title: 'Total waiting time of an order',
          lines: [
            { tex: 'W = \\sum_{k=1}^{n} (\\text{start of job } k) = \\sum_{k=1}^{n} \\sum_{j<k} d_j', why: 'each job waits for every job before it' },
            { tex: 'W = \\sum_{j=1}^{n} (n - j)\\, d_j', why: 'job j is counted once for every job after it' },
            { tex: '\\text{swap } j, j{+}1: \\; \\Delta W = d_{j+1} - d_j', why: 'only the two weights n − j and n − j − 1 trade places' },
          ],
          result: 'ΔW < 0 exactly when d_j > d_{j+1}, so the order with no such pair (sorted ascending) is optimal.',
        },
        {
          t: 'md',
          md: '**Earliest deadline first.** Call a pair of neighbours an *inversion* if the first has the later deadline. Take an optimal schedule with no idle time. If it has an inversion i, j (due dᵢ > dⱼ, i first), swap them. Job j now ends earlier, so its lateness falls. Job i now ends when j used to end, at time f; its lateness becomes f − dᵢ < f − dⱼ, which was j\'s old lateness. So the maximum does not grow. Each swap removes one inversion, so after finitely many swaps we reach the deadline order without making anything worse.',
        },
        {
          t: 'md',
          md: '**Job sequencing.** Let J be the richest job and O an optimal set. If J is not in O, the hour J would take (the latest free one ≤ its deadline) is used in O by some poorer job, or is empty; put J there instead and the profit does not fall. Choosing the *latest* free hour is safe: any job that could use an earlier hour can also use every hour before it, so leaving early hours open never hurts. Checking free hours one by one is O(n·D); a union-find over hours ("next free hour at or before t") makes it near O(n log n).',
        },
        {
          t: 'md',
          md: '**Comparator sorts.** Some exchange arguments give a comparison, not a key. To make the largest number by joining numbers, put a before b when the text a+b is larger than b+a ("9" + "34" = "934" beats "349"). This comparison is transitive, so sorting with it is valid. For the smallest weighted completion time Σ wᵢCᵢ, put i before j when tᵢ·wⱼ < tⱼ·wᵢ (Smith\'s rule); compare by cross-multiplying, never by dividing, to stay in exact integers.',
        },
      ],
    },
  ],
}

export const intervalScheduling: Page = {
  id: 'interval-scheduling',
  title: 'Interval scheduling',
  summary: 'Earliest finish first, and its cousins: fewest arrows and fewest clips to cover a line.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'One seminar hall, eight talk requests, each with a start and end time. Talks cannot overlap. Which talks do you accept to fit the most of them?',
    },
    {
      t: 'why',
      problem: 'One hall, many requests. Each request has a fixed start and end, and two talks cannot share the hall. You want to say yes to as many people as possible.',
      first: 'Take the talk that starts first, then the next that fits. Or take the shortest talks first. Both sound fair.',
      hurts: 'The first talk may run all day and block ten others. A short talk may sit across the join of two good ones and cost you both.',
      idea: 'Ask what a yes really costs. It costs the hall **until that talk ends**. So accept the talk that gives the hall back soonest.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Interval', md: 'A stretch of time, or of a line, with a start and an end.' },
        { term: 'Overlap', md: 'Two intervals overlap when one starts before the other has ended.' },
        { term: 'Half-open, written [9, 10)', md: 'It includes 9 but not 10, so a talk ending at 10 and one starting at 10 fit together.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-hall-day',
      caption: 'Two sensible rules on the same day. Watch when the hall becomes free again.',
    },
    {
      t: 'md',
      md: 'Now do the same by hand, and look closely at why one long talk does so much harm.',
    },
    {
      t: 'steps',
      title: 'Three talks: P is 9 to 12, Q is 10 to 11, R is 11 to 13',
      items: [
        { title: 'Earliest start', md: 'P starts first. Take it, and Q and R both clash with it. One talk.' },
        { title: 'Look at the ends instead', md: 'Q ends at 11, P at 12, R at 13.' },
        { title: 'Take Q', md: 'The hall is free again at 11. P needed the hall from 9 to 12, which clashes with Q, so it is out.' },
        { title: 'Take R', md: 'It starts at 11, just when the hall is free. Two talks, and no choice gives three.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-activity',
      caption: 'Meetings are sorted by end. Each step outlines one meeting\'s start and end; taken meetings settle, clashing ones fade.',
      ask: [{ at: 'try', nth: 4, q: 'gr-q-take-d' }],
    },
    {
      t: 'md',
      md: 'The rule "earliest end" may look like a lucky guess. Here is a way to reach it.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does a chosen talk cost?', md: 'It blocks the hall until it ends. Nothing before its end can be used again.' },
        { ask: 'What is left for the others?', md: 'Only the time after that end. So one number describes the whole situation: when the hall is free.' },
        { ask: 'What do we want of that number?', md: 'As small as possible, to leave the most room.' },
        { ask: 'So what is the method?', md: 'Of all the talks that fit, take the one that ends first, again and again. This is **interval scheduling by earliest end**.' },
      ],
    },
    {
      t: 'idea',
      md: '**Sort by end time.** Take every interval that starts at or after the end of the last one you took.',
      points: ['Ending first leaves the most room', 'Earliest start and shortest first both fail', 'O(n log n) for the sort, then one pass'],
    },
    {
      t: 'md',
      md: 'Tempting rules that fail:\n\n| Rule | Breaks on |\n|---|---|\n| Earliest start | one long talk [0, 10) beside [1, 2), [3, 4) |\n| Shortest | [0, 5), [4, 6), [5, 10): short one blocks two |\n| Fewest clashes | harder; a known 11-interval example beats it |',
    },
    {
      t: 'code',
      title: 'Most non-overlapping intervals',
      code: {
        cpp: `int maxMeetings(vector<pair<long long,long long>> iv) {   // [start, end)
    sort(iv.begin(), iv.end(), [](auto& a, auto& b) { return a.second < b.second; });
    int count = 0;
    long long lastEnd = LLONG_MIN;
    for (auto& [s, e] : iv)
        if (s >= lastEnd) { count++; lastEnd = e; }
    return count;
}`,
        java: `static int maxMeetings(long[][] iv) {                    // {start, end}
    Arrays.sort(iv, (a, b) -> Long.compare(a[1], b[1]));
    int count = 0;
    long lastEnd = Long.MIN_VALUE;
    for (long[] m : iv)
        if (m[0] >= lastEnd) { count++; lastEnd = m[1]; }
    return count;
}`,
        python: `def max_meetings(iv):                   # [(start, end)]
    iv.sort(key=lambda m: m[1])
    count, last_end = 0, float('-inf')
    for s, e in iv:
        if s >= last_end:
            count += 1
            last_end = e
    return count`,
        js: `function maxMeetings(iv) {                // [[start, end]]
  iv.sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of iv)
    if (s >= lastEnd) { count++; lastEnd = e; }
  return count;
}`,
        c: `typedef struct { long long s, e; } Iv;
int byEnd(const void *a, const void *b) {
    long long x = ((const Iv *)a)->e, y = ((const Iv *)b)->e;
    return (x > y) - (x < y);
}
int max_meetings(Iv *iv, int n) {
    qsort(iv, n, sizeof(Iv), byEnd);
    int count = 0;
    long long lastEnd = LLONG_MIN;
    for (int k = 0; k < n; k++)
        if (iv[k].s >= lastEnd) { count++; lastEnd = iv[k].e; }
    return count;
}`,
      },
    },
    {
      t: 'md',
      md: '**The mirror problem.** Balloons are ranges; an arrow at x bursts every balloon containing x. The fewest arrows? Sort by end and shoot at the end of the first balloon not yet burst.',
    },
    {
      t: 'steps',
      title: 'Three balloons: [1, 4], [3, 6] and [7, 9]',
      items: [
        { title: 'Where must the first arrow go?', md: 'The first balloon has to be burst, so somewhere from 1 to 4.' },
        { title: 'How far right can it go?', md: 'At 4 it still hits the first balloon, and it reaches the most others.' },
        { title: 'Shoot at 4', md: 'It bursts [1, 4] and [3, 6].' },
        { title: 'Shoot at 9', md: 'The last balloon needs its own arrow. Two arrows in all.' },
      ],
    },
    { t: 'viz', algo: 'gr-arrows', caption: 'Each arrow goes at the earliest end still unburst. The marked rows burst together.' },
    {
      t: 'md',
      md: '**Covering.** To cover the line from 0 to T with the fewest clips, sort by start and, among clips that start inside the covered part, take the one reaching farthest.',
    },
    { t: 'viz', algo: 'gr-cover', caption: 'The bar below fills as clips are chosen. Only clips starting inside the covered part are allowed.' },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Read whether ends are **open or closed**. Meetings [1, 3) and [3, 5) fit together; balloons [1, 3] and [3, 5] share the point 3. That one character decides `>=` versus `>`.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Badminton court', ask: 'Bookings are 6 to 8, 7 to 9, 8 to 10 and 9 to 11. How many can one court take?', work: ['The earliest end is 8: take 6 to 8.', '7 to 9 clashes. 8 to 10 starts just as the court is free: take it.', '9 to 11 clashes.'], answer: '2 bookings' },
        { title: 'How many to cancel', ask: 'Bookings are 1 to 4, 2 to 3 and 3 to 5. What is the fewest to cancel so that none clash?', work: ['Keep as many as possible, then cancel the rest.', 'By end: take 2 to 3, refuse 1 to 4, take 3 to 5.', '2 of the 3 stay.'], answer: 'cancel 1' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Room and court booking', md: 'Fitting the most bookings into one room or one badminton court.' },
        { place: 'One machine, many orders', md: 'Each order needs the machine for a fixed slot, and you want to serve the most customers.' },
        { place: 'Video highlights', md: 'Covering a whole match with the fewest recorded clips is the covering version, later in this lesson.' },
      ],
    },
    { t: 'check', ids: ['gr-q-sort-key-interval', 'gr-q-erase-count', 'gr-q-arrows-count', 'gr-q-closed-open', 'gr-q-cover-rule'] },
    {
      t: 'deeper',
      title: 'Proofs: "greedy stays ahead" and the matching lower bound',
      blocks: [
        {
          t: 'md',
          md: '**Earliest finish stays ahead.** Let greedy pick g₁, g₂, …, gₖ and an optimal plan pick o₁, …, oₘ, both in time order. Claim: end(gᵣ) ≤ end(oᵣ) for every r ≤ k.\n\n- r = 1: g₁ ends first of all intervals.\n- Step: oᵣ₊₁ starts after oᵣ ends ≥ … ≥ gᵣ ends, so oᵣ₊₁ was still available to greedy at step r + 1. Greedy picked the earliest end among available ones, so end(gᵣ₊₁) ≤ end(oᵣ₊₁).\n\nIf m > k, then oₖ₊₁ starts after end(oₖ) ≥ end(gₖ), so greedy would have taken it, a contradiction. Hence k = m.',
        },
        {
          t: 'md',
          md: '**Arrows: a matching lower bound.** The balloons that made greedy shoot are pairwise disjoint: each starts after the previous arrow, which sits at the previous trigger\'s end. Disjoint balloons need different arrows, so any plan uses at least as many arrows as greedy. Greedy is feasible and meets the bound, so it is optimal. The same argument shows *max disjoint intervals = min stabbing points* for intervals on a line.',
        },
        {
          t: 'md',
          md: '**Removals.** The fewest intervals to delete so that the rest do not overlap is n minus the most non-overlapping ones, so it is the same algorithm.\n\n**Covering.** Suppose some optimal cover agrees with greedy on its first r clips, so both cover [0, c]. Its next clip must start ≤ c; greedy took the clip starting ≤ c that reaches farthest, so swapping ours in covers at least as much. By induction greedy uses no more clips. If no clip starting ≤ c goes past c, no cover exists.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Most non-overlapping / fewest removals', time: 'O(n log n)', space: 'O(1) extra' },
            { op: 'Fewest arrows', time: 'O(n log n)', space: 'O(1) extra' },
            { op: 'Fewest clips to cover [0, T]', time: 'O(n log n)', space: 'O(1) extra' },
          ],
        },
      ],
    },
  ],
}

export const jumpsGas: Page = {
  id: 'jumps-gas',
  title: 'Jump and gas-station problems',
  summary: 'Walk once, carry the farthest reach or the fuel in the tank, and act only when forced.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'Stones cross a river in a line. The number on each stone says how far forward you may jump from it, at most. Starting on the first stone, can you reach the last one? (In the pictures, each stone is a square.)',
    },
    {
      t: 'why',
      problem: 'You move along a line, and every stop limits how far you can go next. You want to know whether the end can be reached, and in how few moves.',
      first: 'From each stone, try every allowed jump, and from there every jump again, until some path arrives.',
      hurts: 'Each stone multiplies the paths. With 30 stones and just two choices on each, that is around 100 crore paths, and most of them visit the same stones again.',
      idea: 'How you got to a stone does not matter. Only **the farthest stone reached so far** matters, and that is a single number to carry as you walk.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Reach', md: 'The farthest square you can get to, using any square you have already reached.' },
        { term: 'Prefix', md: 'The front part of a row: square 0 up to some square, with no gaps.' },
        { term: 'Tank', md: 'The fuel left in the car. It rises at a station and falls on the road.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-river-paths',
      caption: 'Count the paths, then look at how often the same stone is used.',
    },
    {
      t: 'md',
      md: 'The number of paths grows fast, yet there are only a few stones. So ask about stones, not about paths.',
    },
    {
      t: 'steps',
      title: 'Walk over 1 2 0 3',
      items: [
        { title: 'Square 0 holds 1', md: 'You can reach square 1. Reach is 1.' },
        { title: 'Square 1 holds 2', md: 'From here you can reach square 3. Reach becomes 3.' },
        { title: 'Square 2 holds 0', md: 'It adds nothing: 2 + 0 = 2 is less than 3. But you are not stuck, because you never had to land here.' },
        { title: 'Square 3 is the last', md: 'Reach is 3, so yes. One number did the work of all the paths.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-jump',
      caption: 'The shaded band is every square we can reach so far. It only grows.',
      ask: [{ at: 'extend', nth: 4, q: 'gr-q-jump-stuck' }],
    },
    {
      t: 'md',
      md: 'The walk uses one number. Here is how you could arrive at it without being told.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do two paths to one stone share?', md: 'Everything that comes after. So only "can I stand here?" matters.' },
        { ask: 'Which stones can I stand on?', md: 'If I can reach stone 5, I could also have stopped earlier. So there are never gaps before it.' },
        { ask: 'How do I describe "all stones up to 5"?', md: 'With one number: 5. That is the reach.' },
        { ask: 'So what is the method?', md: 'Look at each stone inside the reach once. If it jumps past the reach, the reach grows. This is the **farthest reach** walk.' },
      ],
    },
    {
      t: 'idea',
      md: 'Reach problems: walk left to right once and **carry the best reach so far**. Act only when you are forced to.',
      points: ['Reachable squares always form a prefix', 'Fewest jumps: windows, like BFS levels', 'Gas: restart after the tank goes negative'],
    },
    {
      t: 'md',
      md: 'For the **fewest jumps**, group squares by how many jumps they need. Squares needing k jumps form a window; the next window ends at the farthest jump from inside this one. It is breadth-first search without a queue.',
    },
    { t: 'viz', algo: 'gr-jump-min', caption: 'Each band is one more jump. The next band ends at the farthest landing seen in this one.' },
    {
      t: 'code',
      title: 'Fewest jumps to the last square',
      code: {
        cpp: `int fewestJumps(const vector<int>& a) {      // the end is reachable
    int jumps = 0;
    long long end = 0, far = 0;
    for (size_t i = 0; i + 1 < a.size(); i++) {
        far = max(far, (long long)i + a[i]);
        if ((long long)i == end) {               // current window used up
            jumps++;
            end = far;
        }
    }
    return jumps;
}`,
        java: `static int fewestJumps(int[] a) {            // the end is reachable
    int jumps = 0;
    long end = 0, far = 0;
    for (int i = 0; i + 1 < a.length; i++) {
        far = Math.max(far, (long) i + a[i]);
        if (i == end) {                          // current window used up
            jumps++;
            end = far;
        }
    }
    return jumps;
}`,
        python: `def fewest_jumps(a):                    # the end is reachable
    jumps = end = far = 0
    for i in range(len(a) - 1):
        far = max(far, i + a[i])
        if i == end:                        # current window used up
            jumps += 1
            end = far
    return jumps`,
        js: `function fewestJumps(a) {               // the end is reachable
  let jumps = 0, end = 0, far = 0;
  for (let i = 0; i + 1 < a.length; i++) {
    far = Math.max(far, i + a[i]);
    if (i === end) {                      // current window used up
      jumps++;
      end = far;
    }
  }
  return jumps;
}`,
        c: `int fewest_jumps(const int *a, int n) {      /* the end is reachable */
    int jumps = 0;
    long long end = 0, far = 0;
    for (int i = 0; i + 1 < n; i++) {
        if (i + a[i] > far) far = i + a[i];
        if (i == end) {                          /* current window used up */
            jumps++;
            end = far;
        }
    }
    return jumps;
}`,
      },
    },
    {
      t: 'md',
      md: '**Gas stations on a circle.** Station i gives `gas[i]` fuel; driving to the next costs `cost[i]`. From which station can you go all the way round? Drive from a start; the moment the tank goes negative, restart just after that station.',
    },
    {
      t: 'steps',
      title: 'Three stations: fuel 1, 5, 3 and cost 3, 2, 4',
      items: [
        { title: 'What each station leaves', md: '1 − 3 = −2, then 5 − 2 = +3, then 3 − 4 = −1. The sum is 0, so a full round is possible.' },
        { title: 'Start at station 0', md: 'The tank falls to −2 at once. Station 0 cannot be the start.' },
        { title: 'Start at station 1', md: 'The tank goes 3, then 2, then 0. We are round.' },
        { title: 'Why skip whole stretches?', md: 'If a trip fails, any station inside it would start with less fuel than we had there. It fails too.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-gas',
      caption: 'Each box is gas − cost. A negative tank rules out every station since the last start.',
      ask: [{ at: 'drive', nth: 1, q: 'gr-q-gas-start' }],
    },
    {
      t: 'examples',
      items: [
        { title: 'Phone battery', ask: 'Five charging points stand in a line. From them you can move at most 1, 3, 1, 0 and 2 points ahead. Can you reach the last one?', work: ['Point 0: the reach is 1.', 'Point 1: 1 + 3 = 4, and the last point is number 4.'], answer: 'yes' },
        { title: 'Fewest hops', ask: 'Towers can pass a message 2, 3, 1, 1 and 1 towers ahead. How many hops from the first to the last of the five?', work: ['One hop reaches towers 1 and 2.', 'From tower 1, 3 more towers ahead is tower 4, the last one.'], answer: '2 hops' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Planning refills', md: 'Fuel stops, charging stops and water points on a trek all ask how far you can get before the next one.' },
        { place: 'Watering a garden', md: 'Choosing the fewest taps that cover a whole row uses the same farthest-reach walk.' },
        { place: 'Relay links', md: 'Passing a signal down a line of towers in the fewest hops, when each tower has its own range.' },
      ],
    },
    { t: 'check', ids: ['gr-q-reach-prefix', 'gr-q-jumps-bfs', 'gr-q-gas-total', 'gr-q-gas-skip', 'gr-q-jump-fill'] },
    {
      t: 'deeper',
      title: 'Proofs for reach, fewest jumps and the gas station',
      blocks: [
        {
          t: 'md',
          md: '**Reach is a prefix.** If square j is reachable and i < j, then i is reachable: the path to j jumps over or lands on i, and a jump that passes i could have stopped at i instead (jumps can be shorter than a[i]). So "reachable" means "≤ reach", and one number describes it. If we meet a square i > reach, no reachable square jumps past i − 1, so nothing beyond is reachable.',
        },
        {
          t: 'md',
          md: '**Fewest jumps.** Let Wₖ be the squares whose fewest-jump count is k. By the prefix argument the union W₀ ∪ … ∪ Wₖ is a prefix [0, endₖ], and endₖ₊₁ = max over i ≤ endₖ of i + a[i]. The loop computes exactly these ends, counting one jump per window: it is BFS where each level is an interval, so no queue is needed. O(n) time, O(1) space.',
        },
        {
          t: 'md',
          md: '**Gas station.** Two facts.\n\n1. If Σ(gas − cost) < 0, no start works: going round once uses more fuel than exists.\n2. If starting at s, the tank first goes negative after station i, then no start s′ in (s, i] works. Starting at s we reached s′ with a tank ≥ 0; starting at s′ we would arrive at i with *less* fuel, so also negative.\n\nSo after one pass only the last start remains. If the total is ≥ 0, it works: the part after it has a non-negative sum all the way to the end, and the part before it (the failed stretches) sums to at most the total minus that, which the fuel carried in covers. Prefix sums make this exact: the answer is the index right after the minimum prefix sum.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Can reach the end', time: 'O(n)', space: 'O(1)' },
            { op: 'Fewest jumps', time: 'O(n)', space: 'O(1)' },
            { op: 'Gas station start', time: 'O(n)', space: 'O(1)' },
          ],
        },
      ],
    },
  ],
}
