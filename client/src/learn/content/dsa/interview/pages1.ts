import type { Page } from '../../../types'

/* Interview playbook, lessons 1–3: the routine, the patterns, talking it through. */

export const solvingRoutine: Page = {
  id: 'solving-routine',
  title: 'The solving routine',
  summary: 'Six steps, always in the same order: understand, examples, brute force, improve, code, test.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `An interviewer reads you a problem and waits. Many people freeze, or start typing at once. Strong candidates do the same six things every time, in the same order. Here they are, on one problem: **find two numbers that add up to a target.**`,
    },
    {
      t: 'why',
      problem: 'You have 45 minutes, a problem you have never seen, and someone watching. You must get from a story to working code.',
      first: 'Start typing as soon as an idea appears.',
      hurts: 'The idea may answer the wrong question. After 20 minutes you find that values can repeat, or that the plan is too slow, and you start again with half the time gone.',
      idea: 'Use a fixed order in which **mistakes show up while they are cheap**. A wrong understanding costs one minute if you find it in a question, and twenty if you find it in code.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Brute force', md: 'The obvious answer that tries everything. It is slow, but surely right.' },
        { term: 'Constraints', md: 'The limits of the input: how many values, and how large they are.' },
        { term: 'Edge case', md: 'An unusual but allowed input: empty, one value, all the same.' },
        { term: 'One pass', md: 'Walking over the data once.' },
      ],
    },
    { t: 'viz', algo: 'int-rush-vs-plan', caption: 'The same mistake in both columns. Look at the minute in which it is found.' },
    {
      t: 'think',
      items: [
        { ask: 'What can go wrong first?', md: 'I solve another problem than the one that was asked. So say it back in my own words, and ask about what is unclear.' },
        { ask: 'How do I notice that I understood it?', md: 'I work out one small example **by hand**. If the answer is not the expected one, it has cost me two minutes.' },
        { ask: 'What do I say when I have no good idea?', md: 'The slow way. It is always there, it is correct, and it shows what is asked. Now I have something to improve.' },
        { ask: 'What do I improve?', md: 'Look at the innermost loop. Which question does it ask again and again? Can something remember the answer?' },
        { ask: 'So what is the routine?', md: 'Restate, example, slow way, improve, code, test. Each step is there to find a mistake **before the next step makes it dear**.' },
      ],
    },
    {
      t: 'steps',
      title: 'The routine',
      items: [
        { title: 'Understand', md: 'Say the problem back in your own words. Ask about sizes, negatives, duplicates, empty input.' },
        { title: 'Examples', md: 'Work one small example by hand, plus one tricky one.' },
        { title: 'Brute force', md: 'Say the obvious answer and its cost, even if it is slow.' },
        { title: 'Improve', md: 'Find the repeated work and remove it.' },
        { title: 'Code', md: 'Write it cleanly, naming things well.' },
        { title: 'Test', md: 'Run your examples through the code by hand, then the edge cases.' },
      ],
    },
    {
      t: 'viz',
      algo: 'int-two-sum-race',
      caption: 'Brute force checks pairs; the improvement asks the map one question per value. Watch the counter.',
      ask: [{ at: 'look', nth: 7, q: 'int-q-map-answer' }],
    },
    {
      t: 'md',
      md: `**How to find the improvement.** Point at the inner loop and ask: what question does it answer? In two sum it asks "is the partner somewhere before me?". A map answers that in one step. In the stock problem below it asks "what was the cheapest earlier day?". One running minimum answers it.`,
    },
    {
      t: 'viz',
      algo: 'int-stock-one-pass',
      caption: 'Best day to buy and sell: the brute force tries every pair of days; keeping the cheapest day so far makes it one pass.',
    },
    {
      t: 'idea',
      md: '**Say the brute force first, then improve it.** A correct slow answer is a foothold.',
      points: ['The slow part is usually a question asked again and again', 'Remember the answers (a map, a running minimum) instead', 'Then code, then test by hand'],
    },
    {
      t: 'steps',
      title: 'The routine on real values: 9 4 12 6 1 15 8, target 14',
      items: [
        { title: 'Understand', md: '"I return the places of two different entries that add up to 14. Is there always an answer?"' },
        { title: 'Example', md: '6 + 8 = 14. A tricky one: with target 8, may I use the 4 twice? No, it is there once.' },
        { title: 'Brute force', md: 'Try all pairs. Here it takes 18 checks, and for n values about n²/2.' },
        { title: 'Improve', md: 'At 8, the inner loop asks "was there a 6 before me?". A map answers that in one look.' },
        { title: 'Code and test', md: 'Seven looks in place of 18 checks. Then run the example through the code by hand.' },
      ],
    },
    {
      t: 'code',
      title: 'Two sum in one pass',
      code: {
        cpp: `vector<int> twoSum(const vector<int>& a, int target) {
    unordered_map<int, int> seen;              // value -> index
    for (int j = 0; j < (int)a.size(); j++) {
        auto it = seen.find(target - a[j]);
        if (it != seen.end()) return {it->second, j};
        seen[a[j]] = j;
    }
    return {};                                 // no pair
}`,
        java: `static int[] twoSum(int[] a, int target) {
    Map<Integer, Integer> seen = new HashMap<>();   // value -> index
    for (int j = 0; j < a.length; j++) {
        Integer i = seen.get(target - a[j]);
        if (i != null) return new int[]{i, j};
        seen.put(a[j], j);
    }
    return new int[0];                              // no pair
}`,
        python: `def two_sum(a, target):
    seen = {}                       # value -> index
    for j, x in enumerate(a):
        if target - x in seen:
            return seen[target - x], j
        seen[x] = j
    return None                     # no pair`,
        js: `function twoSum(a, target) {
  const seen = new Map();          // value -> index
  for (let j = 0; j < a.length; j++) {
    if (seen.has(target - a[j])) return [seen.get(target - a[j]), j];
    seen.set(a[j], j);
  }
  return null;                     // no pair
}`,
        c: `/* C has no built-in map: sort (value, index) pairs, then walk two pointers in. */
typedef struct { long long v; int i; } Item;
static int byValue(const void *x, const void *y) {
    const Item *p = x, *q = y;
    return (p->v > q->v) - (p->v < q->v);
}
int two_sum(const long long *a, int n, long long target, int *oi, int *oj) {
    Item *s = malloc(n * sizeof *s);
    for (int k = 0; k < n; k++) { s[k].v = a[k]; s[k].i = k; }
    qsort(s, n, sizeof *s, byValue);
    int lo = 0, hi = n - 1, ok = 0;
    while (lo < hi) {
        long long sum = s[lo].v + s[hi].v;
        if (sum == target) { *oi = s[lo].i; *oj = s[hi].i; ok = 1; break; }
        if (sum < target) lo++; else hi--;
    }
    free(s);
    return ok;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'On the job', md: 'A bug report is handled in the same order: what is wrong, one small case that shows it, then the fix.' },
        { place: 'Exams', md: 'Reading the question twice and trying a small case saves more marks than fast writing.' },
        { place: 'Contests', md: 'Strong contestants read the limits before they think of a method.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The questions to ask',
          ask: '"Given a list of meetings, find the free time." Before you think of any solution: what do you ask?',
          work: [
            'Are the meetings sorted? May they overlap?',
            'Does time before the first meeting count?',
            'Two that touch, 9–10 and 10–11: is there free time in between?',
            'What do I return when there is none?',
          ],
          answer: 'at least these four, and each one can change the program',
        },
        {
          title: 'From the slow way to a better one',
          ask: 'Is there a value that appears twice in a list of 100,000? The slow way compares all pairs. What does the inner loop ask, and what remembers the answer?',
          work: [
            'The inner loop asks: "have I seen this value before?"',
            'A set answers that in one step.',
            'Walk once: is it in the set? If not, put it in.',
          ],
          answer: 'a set; about 100,000 steps in place of 5 billion',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Questions worth asking first',
      md: 'Can values be negative or repeat? How large is n? What should I return when there is no answer? Can I change the input? Each answer can change the best solution.',
    },
    { t: 'check', ids: ['int-q-routine-order', 'int-q-brute-why', 'int-q-repeated-work', 'int-q-clarify'] },
    {
      t: 'deeper',
      title: 'Why one pass finds the answer, and what it costs',
      blocks: [
        {
          t: 'md',
          md: `**Correctness.** When the loop reaches index $j$, the map holds every value at an index below $j$ (each is stored after its own look-up). If a pair $(i, j)$ with $i < j$ adds up to the target, then at step $j$ the partner $a[i]$ is already stored, so it is found. Nothing is found too early either: a hit at $j$ is a real pair. So the first hit is the pair with the **smallest $j$**.

**Cost.** Each index does one look-up and one insert, each $O(1)$ on average for a hash map: $O(n)$ time and $O(n)$ space. Brute force checks $\\binom{n}{2} = n(n-1)/2$ pairs: $O(n^2)$ time, $O(1)$ space. That is the trade: memory for time.

**Duplicates.** With $a = [3, 3]$ and target 6, the first 3 is stored before the second looks for its partner, so $(0, 1)$ is found. Storing before looking up would wrongly pair an element with itself.`,
        },
      ],
    },
  ],
}

export const patternRecognition: Page = {
  id: 'pattern-recognition',
  title: 'Spotting the pattern',
  summary: 'Most problems are a dozen ideas in disguise. Nine yes/no questions point to the right one.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Most interview problems are one of about a dozen ideas, wearing a story. The story is about trains, marks or temperatures; the clues are what is sorted, what must be contiguous, and what is connected.`,
    },
    {
      t: 'why',
      problem: 'There are thousands of practice problems, and the one you get will probably be new to you.',
      first: 'Solve as many as you can, and hope to meet one that you know.',
      hurts: 'A new story hides an old idea. Someone who remembers "the banana problem" does not see it again when it is about ships and days.',
      idea: 'Sort problems by **what they allow you to do**, not by their story. A few yes/no questions about the input lead to about a dozen ideas.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Pattern', md: 'A way of solving that fits a whole family of problems.' },
        { term: 'Clue', md: 'A word or a limit in the problem that points to a pattern.' },
        { term: 'Contiguous', md: 'Next to each other, without gaps: a stretch of the array.' },
        { term: 'Monotone', md: 'It changes only one way. Once "yes", it stays "yes".' },
      ],
    },
    { t: 'viz', algo: 'int-same-problem', caption: 'Three stories fall together when you cover the names. The fourth one looks the same, but it is not.' },
    {
      t: 'think',
      items: [
        { ask: 'What is the same in problems I have solved?', md: 'Not the stories. Knights, words and stations have nothing in common. The **questions** about them do.' },
        { ask: 'Which questions tell the most?', md: 'What are the things? What is one step, and what does it cost? What is wanted: the fewest, all of them, how many, yes or no?' },
        { ask: 'What else is written there?', md: 'Small words: *sorted*, *in a row*, *connected*, *at most k*. Each one allows a method that would be wrong without it.' },
        { ask: 'And the size of n?', md: 'It says how fast I have to be. That rules out half of the ideas before I begin.' },
        { ask: 'So what do I do?', md: 'Cover the story, write down things, step, wanted and n. Then look at the table of clues, and **check** the condition of the method.' },
      ],
    },
    {
      t: 'viz',
      algo: 'int-pattern-tree',
      caption: 'Each problem walks down the tree. Change the list of problems to try others.',
      ask: [{ at: 'card', nth: 3, q: 'int-q-knight-pattern' }],
    },
    {
      t: 'md',
      md: `| The problem says… | Think… |
|---|---|
| sorted, or "smallest x that works" | binary search |
| subarray, substring, "longest", "at most k" | sliding window |
| subarray sum with negatives | prefix sums + map |
| pairs, "seen before?", counts | hash map |
| fewest steps, nearest | BFS |
| islands, groups, "connected" | DFS or union-find |
| every combination or arrangement | backtracking |
| count ways, best value, "can you" | DP |
| next greater, brackets | stack |
| k largest, running median | heap |`,
    },
    {
      t: 'viz',
      algo: 'int-binary-answer',
      caption: 'A disguised sorted input: "the slowest speed that still finishes". If a speed works, every faster one works, so binary search the speed.',
    },
    {
      t: 'idea',
      md: '**Read the clues, not the story.** The constraints and the shape of the question name the technique.',
      points: ['Sorted or monotone → binary search', 'Contiguous → window or prefix sums', 'Connected → BFS or DFS; choices → DP or backtracking'],
    },
    {
      t: 'steps',
      title: 'By hand: piles of 3, 6, 7, 11 bananas, 8 hours, slowest speed?',
      items: [
        { title: 'Find the clue', md: '"The slowest speed that still works." If speed 5 works, 6 works too. That is monotone.' },
        { title: 'Name the pattern', md: 'A yes/no answer that flips once: binary search, here on the speed from 1 to 11.' },
        { title: 'Try 6', md: 'The piles take 1 + 1 + 2 + 2 = 6 hours. It works, so look at 6 and below.' },
        { title: 'Try 3', md: '1 + 2 + 3 + 4 = 10 hours. Too slow, so look above 3.' },
        { title: 'Try 5, then 4', md: 'Both take 8 hours and work. The answer is 4, after four tries.' },
      ],
    },
    {
      t: 'code',
      title: 'Binary search on the answer (smallest x for which ok(x) is true)',
      code: {
        cpp: `// ok(x) is false ... false true ... true; returns the first true in [lo, hi]
long long firstTrue(long long lo, long long hi, function<bool(long long)> ok) {
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;       // mid works: the answer is mid or smaller
        else lo = mid + 1;           // mid fails: the answer is larger
    }
    return lo;
}`,
        java: `// ok(x) is false ... false true ... true; returns the first true in [lo, hi]
static long firstTrue(long lo, long hi, LongPredicate ok) {
    while (lo < hi) {
        long mid = lo + (hi - lo) / 2;
        if (ok.test(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
        python: `# ok(x) is False ... False True ... True; returns the first True in [lo, hi]
def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid
        else: lo = mid + 1
    return lo`,
        js: `// ok(x) is false ... false true ... true; returns the first true in [lo, hi]
function firstTrue(lo, hi, ok) {
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
        c: `/* ok(x) is 0 ... 0 1 ... 1; returns the first x in [lo, hi] with ok(x) = 1 */
long long first_true(long long lo, long long hi, int (*ok)(long long)) {
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Doctors', md: 'They do not remember each patient. They ask questions that narrow the causes, one after another.' },
        { place: 'Everyday programming', md: '"Have I seen this before?" is a map, whether it is about orders, users or web pages.' },
        { place: 'When the clue misleads', md: 'A pattern is a first guess. Check what it needs before you trust it.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which pattern?',
          ask: '"Ships must carry 500 parcels within 7 days, in the given order. How small can the ship be?"',
          work: [
            'The question: the smallest size that works.',
            'If a ship of size x is large enough, then every larger one is too.',
            'Yes and no do not alternate: no, no, no, yes, yes.',
          ],
          answer: 'binary search on the answer',
        },
        {
          title: 'One word is different',
          ask: '"The longest stretch with a sum of at most 100." Once all numbers are positive, and once some are negative. Is it the same pattern?',
          work: [
            'Positive: a longer stretch has a larger sum. So a window can grow and shrink.',
            'Negative: a longer stretch may have a smaller sum. The window no longer knows when to shrink.',
            'Then running totals are needed.',
          ],
          answer: 'no; a window for the first, prefix sums for the second',
        },
      ],
    },
    { t: 'check', ids: ['int-q-clue-match', 'int-q-pattern-negatives', 'int-q-pattern-k-closest', 'int-q-monotone-answer'] },
    {
      t: 'deeper',
      title: 'When two patterns both seem to fit',
      blocks: [
        {
          t: 'md',
          md: `**Window or prefix sums?** A window moves its left edge forward for good. That is safe only if shrinking never needs to be undone, which holds when all values are non-negative (a sum can only grow as the window widens). With negatives, use prefix sums: subarray $l..r$ sums to $k$ exactly when $P[r+1] - P[l] = k$.

**Greedy or DP?** Greedy is right only when one local choice is provably safe. Coins 1, 3, 4 and amount 6: greedy takes 4 + 1 + 1 (three coins), but 3 + 3 is two. When you cannot prove the greedy choice, reach for DP.

**BFS or DFS?** Both visit everything; only BFS visits in order of distance. Use BFS when the question is "fewest steps" with equal step costs, and Dijkstra when steps cost different amounts.`,
        },
      ],
    },
  ],
}

export const talking: Page = {
  id: 'talking',
  title: 'Talking while you code',
  summary: 'What to say at each step, so the interviewer can follow your thinking and help when you need it.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Interviewers grade what they hear as well as what compiles. Ten silent minutes look exactly like being stuck. Below, each frame is a sentence you could say aloud while solving.`,
    },
    {
      t: 'why',
      problem: 'The interviewer cannot see into your head. They must decide whether you think clearly, from what you say and write.',
      first: 'Think quietly, and explain at the end.',
      hurts: 'If the end does not come in time, there is nothing to judge. And if you took a wrong turn in minute 5, nobody could tell you before minute 30.',
      idea: 'Say each **decision and its reason** when you make it. Then the interviewer can follow you, and a small hint at the right moment can save the round.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Narrate', md: 'To say aloud what you do and why, while you do it.' },
        { term: 'Invariant', md: 'A sentence that stays true the whole time, such as "no letter repeats inside my window".' },
        { term: 'Hint', md: 'A small push from the interviewer. It is an offer of help, not a mark against you.' },
        { term: 'Trade-off', md: 'Something you win and something you pay for it, such as time against memory.' },
      ],
    },
    { t: 'viz', algo: 'int-hint-line', caption: 'One sentence at the right moment, and the interviewer can help.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the interviewer want to know?', md: 'Not only whether it works. How do you think, and what is it like to work with you?' },
        { ask: 'What can they see while I am silent?', md: 'Nothing. Somebody who is thinking well looks exactly like somebody who is stuck.' },
        { ask: 'Should I say everything, then?', md: 'No. "Now I write a for loop" helps nobody. Say what I **decide**, and why: that is where mistakes sit.' },
        { ask: 'And when I am stuck?', md: 'Say that, too. "The slow way reads the list again for each value. I am looking for something that remembers." Now a hint can come.' },
        { ask: 'So what is the habit?', md: 'One sentence before each step: what I do, why, and what stays true. Then do it.' },
      ],
    },
    {
      t: 'viz',
      algo: 'int-narrated-window',
      caption: 'Longest stretch without a repeated letter. Read each note as something said out loud.',
      ask: [{ at: 'jump', nth: 1, q: 'int-q-left-jump' }],
    },
    {
      t: 'idea',
      md: '**Narrate decisions, not keystrokes.** Say what you keep true and why each move keeps it true.',
      points: ['State the invariant once ("no repeats in the window")', 'Say why before each line, not after', 'Say it when you are unsure; it invites a hint'],
    },
    {
      t: 'md',
      md: `**Useful sentences**

- "Let me restate it: …"
- "A brute force would be …, which is O(n²). n is 10⁵, so I need better."
- "The repeated work is …; I can keep … instead."
- "I'll keep this true: …"
- "Let me trace my example through the code."
- "Edge cases: empty, one element, all the same."`,
    },
    {
      t: 'steps',
      title: 'What you would say, on "abcbdeafbc"',
      items: [
        { title: 'At the start', md: '"I keep a window without repeats. The right end walks on, and the left end only moves forward."' },
        { title: 'After a, b, c', md: '"The window is abc, so the best is 3."' },
        { title: 'At the second b', md: '"b was last at place 1, inside my window. So the left end jumps to place 2."' },
        { title: 'A few letters on', md: '"The window is now cbdeaf. That is 6, the best so far."' },
        { title: 'At the end', md: '"The answer is 6. Each letter enters and leaves once, so the time is O(n)."' },
      ],
    },
    {
      t: 'code',
      title: 'Longest stretch with no repeated letter',
      code: {
        cpp: `int longestUnique(const string& s) {
    vector<int> last(256, -1);        // last index of each byte
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        unsigned char c = s[right];
        if (last[c] >= left) left = last[c] + 1;   // repeat inside: jump past it
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}`,
        java: `static int longestUnique(String s) {
    int[] last = new int[256];
    Arrays.fill(last, -1);
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
        python: `def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, c in enumerate(s):
        if last.get(c, -1) >= left:
            left = last[c] + 1
        last[c] = right
        best = max(best, right - left + 1)
    return best`,
        js: `function longestUnique(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (last.has(c) && last.get(c) >= left) left = last.get(c) + 1;
    last.set(c, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
        c: `int longest_unique(const char *s) {
    int last[256], left = 0, best = 0;
    for (int k = 0; k < 256; k++) last[k] = -1;
    for (int right = 0; s[right]; right++) {
        unsigned char c = (unsigned char)s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Pair programming', md: 'Two people at one screen work this way: one types and says what, the other listens and checks.' },
        { place: 'Code reviews', md: '"Why did you do it like this?" is the most common question. The habit gives you the answer.' },
        { place: 'Pilots', md: 'They call out important settings aloud, so that the other pilot can catch a mistake.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Make it better',
          ask: 'You say: "I\'ll use a map here." What is missing?',
          work: [
            'What does it hold? "From each value to its place."',
            'Why? "So I can see in one step whether the partner came before."',
            'What does it cost? "One walk, and memory for n entries."',
          ],
          answer: 'what it holds, why, and what it costs',
        },
        {
          title: 'A hint has come',
          ask: 'The interviewer says: "What if the list were sorted?" What do you say?',
          work: [
            'It is not a quiz question. It is a sign for the direction.',
            'Think aloud: "Then equal values stand together, and I could move two pointers."',
            'Then check: "Sorting costs n log n. Is that all right here?"',
          ],
          answer: 'say what it would make possible, and what it costs',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Two ways talking goes wrong',
      md: 'Going silent for minutes, and talking without deciding. If you are thinking, say what you are weighing: "a map or sorting first; sorting loses the indexes, so a map."',
    },
    { t: 'check', ids: ['int-q-talk-best', 'int-q-silent', 'int-q-hint', 'int-q-invariant'] },
    {
      t: 'deeper',
      title: 'When you are stuck: a routine that unsticks',
      blocks: [
        {
          t: 'steps',
          items: [
            { title: 'Shrink the input', md: 'Solve n = 1, 2, 3 by hand. Write the answers down and look for the rule.' },
            { title: 'Name the slow question', md: 'In the brute force, which question is asked again and again? Which structure answers it fast: a map, a sorted array, a heap, a prefix array?' },
            { title: 'Change the view', md: 'Sort it. Think of it as a graph. Process it backwards. Fix one end and ask about the other.' },
            { title: 'Relax a rule', md: 'Solve an easier version (no negatives, k = 1, two items) and see what breaks when the rule comes back.' },
            { title: 'Say where you are', md: '"I have O(n²) and I think the inner loop can be a look-up." A good interviewer will nudge; a hint taken well costs far less than silence.' },
          ],
        },
        {
          t: 'md',
          md: `**Why the window is one pass.** \`right\` moves forward $n$ times. \`left\` only ever moves forward, and never past \`right + 1\`, so it moves at most $n$ times in total. Each move is $O(1)$, so the whole scan is $O(n)$, not $O(n^2)$, even though one step can move \`left\` far.`,
        },
      ],
    },
  ],
}
