import type { Page } from '../../../types'

/* ═══════════════════════════════ 5. A hash map from scratch ═══════════════════════════════ */

export const hashMap: Page = {
  id: 'hash-map',
  title: 'Design a hash map',
  summary: 'Build the structure every other design leans on: buckets and chaining, open addressing with linear probing, and a set with O(1) random pick.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        Almost every design in this chapter starts with "a hash map from key to …". Interviewers sometimes take it away: **build it yourself**. It is an array, a function that turns a key into an index, and a plan for when two keys want the same index.
      `,
    },
    {
      t: 'why',
      problem: 'A phone book holds 100,000 names. Somebody types a name, and you must show the number at once.',
      first: 'Keep the names in an array and compare one after another.',
      hurts: 'Up to 100,000 comparisons for one name. Sorting helps, but then every new name must be squeezed into its place.',
      idea: 'An array is instant if you know the index. So **turn the name into an index** with a calculation, and look only there.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Key and value', md: 'What you search by, and what is stored with it.' },
        { term: 'Hash function', md: 'A calculation that turns a key into a number. The same key always gives the same number.' },
        { term: 'Bucket', md: 'One cell of the array.' },
        { term: 'Collision', md: 'Two different keys that get the same cell.' },
        { term: 'Load', md: 'Keys divided by buckets: how crowded it is.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-scene-coats',
      caption: 'Choose the ticket that comes back. Only one hook is ever searched.',
    },
    {
      t: 'think',
      items: [
        { ask: 'When is finding free?', md: 'In an array, if I know the index. So the question is: can the name tell me its index?' },
        { ask: 'Can I turn a name into a number?', md: 'Yes, calculate one from its letters. The same name always gives the same number.' },
        { ask: 'The number is huge. Now what?', md: 'Take the remainder: number mod 10 gives a hook from 0 to 9.' },
        { ask: 'Two names, one hook?', md: 'It will happen, there are more names than hooks. So let a hook hold several, and compare the names there.' },
        { ask: 'When does it get slow?', md: 'When hooks are crowded. So keep items ÷ hooks small and take more hooks in time. That is a **hash map**.' },
      ],
    },
    {
      t: 'md',
      md: `## A cloakroom with 10 hooks

You hand in your coat, and the attendant uses the last digit of your phone number as the hook. When you return, they go straight to that hook. No searching.

Two guests may share a last digit. That is a **collision**, and it is normal. Either hang both coats on the same hook and check the names (**chaining**), or use the next free hook (**open addressing**).`,
    },
    {
      t: 'steps',
      title: 'Keys 15, 22, 35 in 10 buckets, h(k) = k mod 10',
      items: [
        { title: 'put 15', md: '15 mod 10 = 5. Bucket 5 holds 15.' },
        { title: 'put 22', md: 'Bucket 2 holds 22.' },
        { title: 'put 35', md: 'Bucket 5 again: a collision. Its chain is now 15, 35.' },
        { title: 'get 35', md: 'Go to bucket 5, compare with 15, then with 35. Found in two looks. The other nine buckets were never opened.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-hashmap',
      ask: [{ at: 'put', nth: 4, q: 'des-q-ask-chain' }],
      caption: 'h(k) picks one bucket. The key lives only in that bucket’s chain, so only that chain is ever searched.',
    },
    {
      t: 'idea',
      md: '**Array of buckets + hash function + collision rule.** Chaining keeps a small list per bucket. Keep the load (keys ÷ buckets) near 1 and every operation is O(1) on average.',
      points: ['index = h(k) mod m', 'put: update if present, else append', 'grow and rehash when the load gets high'],
    },
    {
      t: 'code',
      title: 'A hash map with chaining',
      code: {
        cpp: `class MyHashMap {
    static const int M = 10007;                  // a prime number of buckets
    vector<pair<int,int>> b[M];
public:
    void put(int k, int v) {
        for (auto& p : b[k % M]) if (p.first == k) { p.second = v; return; }
        b[k % M].push_back({k, v});
    }
    int get(int k) {
        for (auto& p : b[k % M]) if (p.first == k) return p.second;
        return -1;
    }
    void remove(int k) {
        auto& c = b[k % M];
        for (auto& p : c) if (p.first == k) { p = c.back(); c.pop_back(); return; }
    }
};`,
        java: `class MyHashMap {
    static final int M = 10007;
    class Node { int k, v; Node next; Node(int k, int v, Node n) { this.k = k; this.v = v; next = n; } }
    Node[] b = new Node[M];
    void put(int k, int v) {
        for (Node x = b[k % M]; x != null; x = x.next) if (x.k == k) { x.v = v; return; }
        b[k % M] = new Node(k, v, b[k % M]);
    }
    int get(int k) {
        for (Node x = b[k % M]; x != null; x = x.next) if (x.k == k) return x.v;
        return -1;
    }
    void remove(int k) {
        Node dummy = new Node(0, 0, b[k % M]), x = dummy;
        while (x.next != null && x.next.k != k) x = x.next;
        if (x.next != null) x.next = x.next.next;
        b[k % M] = dummy.next;
    }
}`,
        python: `class MyHashMap:
    M = 10007
    def __init__(self):
        self.b = [[] for _ in range(self.M)]
    def put(self, k, v):
        c = self.b[k % self.M]
        for p in c:
            if p[0] == k: p[1] = v; return
        c.append([k, v])
    def get(self, k):
        for key, v in self.b[k % self.M]:
            if key == k: return v
        return -1
    def remove(self, k):
        c = self.b[k % self.M]
        for i, p in enumerate(c):
            if p[0] == k:
                c[i] = c[-1]; c.pop(); return`,
        js: `class MyHashMap {
  constructor() { this.M = 10007; this.b = Array.from({ length: this.M }, () => []); }
  put(k, v) {
    const c = this.b[k % this.M], p = c.find((p) => p[0] === k);
    if (p) p[1] = v; else c.push([k, v]);
  }
  get(k) { const p = this.b[k % this.M].find((p) => p[0] === k); return p ? p[1] : -1; }
  remove(k) {
    const c = this.b[k % this.M], i = c.findIndex((p) => p[0] === k);
    if (i >= 0) { c[i] = c[c.length - 1]; c.pop(); }
  }
}`,
        c: `#define M 10007
int head[M], nxt[MAXN], key[MAXN], val[MAXN], nn = 0;   /* chains, 0 = end */
void put(int k, int v) {
    for (int x = head[k % M]; x; x = nxt[x]) if (key[x] == k) { val[x] = v; return; }
    nn++; key[nn] = k; val[nn] = v; nxt[nn] = head[k % M]; head[k % M] = nn;
}
int get(int k) {
    for (int x = head[k % M]; x; x = nxt[x]) if (key[x] == k) return val[x];
    return -1;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## No lists at all: open addressing

        Store each key in the array itself. If its home slot is taken, try the next slot, wrapping round. A search follows the same path and stops at the key or at an empty slot.
      `,
    },
    {
      t: 'viz',
      algo: 'des-linear-probe',
      ask: [{ at: 'store', nth: 4, q: 'des-q-ask-probe' }],
      caption: 'Keys that collide pile up into a cluster, and every later key landing in it walks to its end.',
    },
    {
      t: 'md',
      md: `
        ## Delete in O(1), pick at random in O(1)

        A random pick needs an array (choose a random index). Deleting from the middle of an array is slow, unless the last element moves into the hole. A map from element to index finds the hole.
      `,
    },
    {
      t: 'viz',
      algo: 'des-randomized-set',
      caption: 'After every call the array has no holes and the map agrees with it. The order changes, but a set has no order.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Eight buckets',
          ask: 'Keys 9, 17, 4, 12 with h(k) = k mod 8. Which share a bucket?',
          work: ['9 mod 8 = 1, 17 mod 8 = 1.', '4 mod 8 = 4, 12 mod 8 = 4.'],
          answer: '9 with 17, and 4 with 12',
        },
        {
          title: 'The next free place',
          ask: 'A table of 5 cells, h(k) = k mod 5. Insert 6, 11, 7 with linear probing.',
          work: ['6 goes to cell 1.', '11: cell 1 is taken, so cell 2.', '7: cell 2 is taken, so cell 3.'],
          answer: 'cells 1, 2, 3',
        },
        {
          title: 'Delete from the middle',
          ask: 'Array A B C D and a map key → index. Remove B without moving C.',
          work: ['Put the last one, D, into the place of B.', 'Correct the map: D → 1.', 'Remove the last cell.'],
          answer: 'A D C, in O(1)',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Language dictionaries', md: 'Python’s `dict`, Java’s `HashMap` and C++’s `unordered_map` are hash tables.' },
        { place: 'Database joins', md: 'To match two tables, a database often builds a hash table on one of them.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Why it stays fast',
      md: 'With about as many buckets as keys, a chain holds about one key on average. When it gets crowded, make the array bigger and put every key in again. That is rare, so the average cost stays O(1).',
    },
    {
      t: 'check',
      ids: ['des-q-ask-chain', 'des-q-ask-probe', 'des-q-hash-load', 'des-q-hash-worst', 'des-q-hash-delete', 'des-q-hash-random', 'des-q-hash-twosum'],
    },
    {
      t: 'deeper',
      title: 'Load factor, resizing and hostile keys',
      blocks: [
        {
          t: 'md',
          md: `
            **Resizing.** When keys ÷ buckets passes a threshold (0.75 in Java's HashMap), make twice as many buckets and re-insert everything. One resize costs O(n), but doubling means it happens rarely: O(1) amortised per insert, the same argument as a growing array.

            **Probing costs.** With load α, a linear-probing search for a present key averages about ½(1 + 1/(1 − α)) probes, and a missing key about ½(1 + 1/(1 − α)²). At α = 0.9 a miss averages about 50 probes: open-addressing tables stay well under full.
          `,
        },
        {
          t: 'md',
          md: `
            **Deletion with probing** cannot just empty a slot: a later key's path may run through it. Mark it with a tombstone that searches walk past and inserts may reuse.

            **Hostile keys.** If attackers know your hash, they can send keys that all collide and make every call O(n). Languages defend with randomised hash seeds (Python, Rust, Go), and Java turns long chains into balanced trees. In contests, unordered_map can be attacked the same way; a custom hash with a random seed fixes it.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 6. Rate limiters and time-based stores ═══════════════════════════════ */

export const rateLimiters: Page = {
  id: 'rate-limiters',
  title: 'Rate limiters and time-based stores',
  summary: 'When time only moves forward: a queue for hits in a window, a sliding log per user, a token bucket refilled lazily, a sorted history for time travel, and snapshots that store only changes.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        APIs refuse you after too many requests; dashboards count hits in the last five minutes; databases answer "what was this value at 9 am?". All of these lean on one fact: **time only moves forward**, so old data can be dropped or found by binary search.
      `,
    },
    {
      t: 'why',
      problem: 'Somebody writes a program that tries passwords on your login page, a thousand a second. You want at most 3 tries in any 10 seconds.',
      first: 'Count the tries in each clock minute and start again from zero.',
      hurts: 'A user can send the full amount at 0:59 and again at 1:00: double the limit within two seconds.',
      idea: 'Look back from **now**. Remember the times of the allowed tries, and forget those that are too old.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Timestamp', md: 'The moment when something happened, stored as a number.' },
        { term: 'Sliding window', md: 'The last w seconds, counted back from now.' },
        { term: 'Expired', md: 'Older than the window.' },
        { term: 'Token bucket', md: 'A bucket that slowly fills with permits. Each request takes one.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-scene-door',
      caption: 'Six tries in five seconds pass the first rule. The second one stops the fourth.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Where does the simple rule leak?', md: 'At the full minute, where everything is forgotten at once. Two halves on both sides add up.' },
        { ask: 'What do I really want to know?', md: '"How many in the last 60 seconds?", counted back from this moment, not from the clock.' },
        { ask: 'What must I remember for that?', md: 'The times of the allowed tries. Older than 60 seconds: no longer needed.' },
        { ask: 'In which order do they expire?', md: 'As they came. So a queue: remove old ones at the front, add the new one at the back.' },
        { ask: 'So what is the method?', md: 'A **sliding window** over a queue. If times take too much memory, keep one number that fills with time: the **token bucket**.' },
      ],
    },
    {
      t: 'steps',
      title: 'At most 3 requests in 10 seconds',
      items: [
        { title: 'Requests at 1, 4, 6', md: 'All allowed. Remembered: 1 4 6.' },
        { title: 'Request at 9', md: 'The three before it are all less than 10 seconds old. Refused.' },
        { title: 'Request at 12', md: 'The one at 1 is 11 seconds old and no longer counts. Remembered: 4 6. Allowed, now 4 6 12.' },
        { title: 'Notice', md: 'Only the oldest can expire, and it is always at the front. So the memory is a queue.' },
      ],
    },
    {
      t: 'md',
      md: `## A simpler rule that leaks

"Count per clock minute and reset at zero" needs only one number. But a user can send the full amount at 0:59 and again at 1:00: twice the limit within two seconds. The queue looks at the **last** 10 seconds from now, so it has no such gap.`,
    },
    {
      t: 'viz',
      algo: 'des-hit-counter',
      ask: [{ at: 'count', nth: 2, q: 'des-q-ask-hits' }],
      caption: 'The oldest hits are at the front. Once a hit leaves the window it never comes back, so dropping it is safe forever.',
    },
    {
      t: 'idea',
      md: '**Times only grow, so old things leave from the front, and every history is already sorted.** A queue drops what expired; a binary search finds "the last entry at or before t".',
      points: ['Window count: queue, drop while front ≤ t − w', 'Rate limit per user: one queue each, only allowed requests', 'Value at time t: append, then upper bound − 1'],
    },
    {
      t: 'code',
      title: 'A sliding-log rate limiter: k requests per w seconds',
      code: {
        cpp: `class RateLimiter {
    int k; long long w;
    unordered_map<string, deque<long long>> log;
public:
    RateLimiter(int k, long long w) : k(k), w(w) {}
    bool allow(const string& user, long long t) {
        auto& d = log[user];
        while (!d.empty() && d.front() <= t - w) d.pop_front();   // left the window
        if ((int)d.size() >= k) return false;                     // refused: not logged
        d.push_back(t); return true;
    }
};`,
        java: `class RateLimiter {
    int k; long w;
    HashMap<String, ArrayDeque<Long>> log = new HashMap<>();
    RateLimiter(int k, long w) { this.k = k; this.w = w; }
    boolean allow(String user, long t) {
        ArrayDeque<Long> d = log.computeIfAbsent(user, z -> new ArrayDeque<>());
        while (!d.isEmpty() && d.peekFirst() <= t - w) d.pollFirst();   // left the window
        if (d.size() >= k) return false;                               // refused: not logged
        d.addLast(t); return true;
    }
}`,
        python: `class RateLimiter:
    def __init__(self, k, w):
        self.k, self.w = k, w
        self.log = defaultdict(deque)
    def allow(self, user, t):
        d = self.log[user]
        while d and d[0] <= t - self.w:          # left the window
            d.popleft()
        if len(d) >= self.k:                     # refused: not logged
            return False
        d.append(t)
        return True`,
        js: `class RateLimiter {
  constructor(k, w) { this.k = k; this.w = w; this.log = new Map(); }
  allow(user, t) {
    if (!this.log.has(user)) this.log.set(user, { q: [], head: 0 });
    const d = this.log.get(user);
    while (d.head < d.q.length && d.q[d.head] <= t - this.w) d.head++;   // left the window
    if (d.q.length - d.head >= this.k) return false;                    // refused: not logged
    d.q.push(t); return true;
  }
}`,
        c: `/* one growing array per user (a small hash map from name to user id) */
typedef struct { long long *t; int head, n, cap; } Log;
int allow(Log *d, long long t, int k, long long w) {
    while (d->head < d->n && d->t[d->head] <= t - w) d->head++;   /* left the window */
    if (d->n - d->head >= k) return 0;                            /* refused: not logged */
    if (d->n == d->cap) { d->cap = d->cap ? 2 * d->cap : 4; d->t = realloc(d->t, sizeof(long long) * d->cap); }
    d->t[d->n++] = t; return 1;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Bursts with an average: the token bucket

        A bucket holds up to C tokens and gains r per second. A request spends tokens if there are enough. Nobody refills it every second: each request adds what dripped in since the last one.
      `,
    },
    {
      t: 'viz',
      algo: 'des-token-bucket',
      caption: 'Filling all at once at the next request gives the same count as filling second by second, because the cap stops the bucket at C either way.',
    },
    {
      t: 'md',
      md: `
        ## Looking back in time

        A time-based store appends (time, value) on each set; the list is sorted for free. A snapshot array goes further: each cell records only its changes, tagged with the snapshot that will see them.
      `,
    },
    {
      t: 'viz',
      algo: 'des-time-map',
      caption: 'get(t) searches for the first time after t and steps back one: the last value set at or before t.',
    },
    {
      t: 'viz',
      algo: 'des-snapshot',
      caption: 'Several sets before one snap keep only the last. A cell never set reads as its start value.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Two in 10 seconds',
          ask: 'Limit 2 in 10 seconds. Requests at 1, 5, 9, 12. Which pass?',
          work: ['1 and 5 pass.', '9: both are younger than 10 seconds. Refused.', '12: the 1 is 11 seconds old and leaves. Passes.'],
          answer: '1, 5 and 12',
        },
        {
          title: 'A bucket of 5',
          ask: '5 tokens at most, 1 comes back per second. 5 requests at once, then 3 seconds of rest. How many can pass now?',
          work: ['The bucket is empty.', '3 seconds bring 3 tokens.'],
          answer: '3',
        },
        {
          title: 'What was the price at 7?',
          ask: 'set(1, 20), set(5, 25), set(9, 30). get(7)?',
          work: ['Look for the last time not after 7.', 'Times 1, 5, 9: it is 5.'],
          answer: '25',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Web APIs', md: 'Many services answer "429 Too Many Requests" when you call too often.' },
        { place: 'Login pages', md: 'A few wrong passwords, and you must wait.' },
        { place: 'Version history', md: '"How did this file look last Monday?" finds the last version before that time.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Spot the pattern',
      md: 'Whenever data arrives with growing timestamps, you get two gifts: old things leave from the front, and the history is already sorted, so binary search works on it.',
    },
    {
      t: 'check',
      ids: ['des-q-ask-hits', 'des-q-rate-boundary', 'des-q-rate-refused', 'des-q-rate-bucket', 'des-q-rate-fixed', 'des-q-time-search', 'des-q-snap-trace'],
    },
    {
      t: 'deeper',
      title: 'Rate limiting in real systems',
      blocks: [
        {
          t: 'md',
          md: `
            **Four algorithms.** A **fixed window** counter (one counter per minute) is tiny but lets 2k requests through around a window edge. A **sliding log** (this lesson) is exact but stores up to k times per user. A **sliding window counter** blends this minute's and last minute's counts by overlap, nearly exact in O(1) memory. A **token bucket** allows controlled bursts; its cousin the **leaky bucket** smooths output to a steady rate.
          `,
        },
        {
          t: 'md',
          md: `
            **Many servers.** One server's memory cannot limit a user who reaches ten servers. Real limiters keep the counters in a shared store such as Redis and update them atomically (a script or INCR with an expiry). Responses use HTTP 429 Too Many Requests, often with a Retry-After header.

            **Persistent structures.** The snapshot array is a small version of a persistent data structure: old versions stay readable. Databases use the same idea (multi-version concurrency control) to let readers see a snapshot while writers continue.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 7. Feeds and leaderboards ═══════════════════════════════ */

export const feedsLeaderboards: Page = {
  id: 'feeds-leaderboards',
  title: 'Feeds and leaderboards',
  summary: 'Heaps inside designs: merge users’ posts into a news feed, keep the top k scores, handle corrections with lazy deletion, and suggest searches from a sorted list.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        "Design Twitter", "design a leaderboard", "top k trending words": the question is always **which items are biggest, newest or most frequent right now**. A heap answers that without sorting everything.
      `,
    },
    {
      t: 'why',
      problem: 'A game has ten million players. The screen shows the 10 best, and scores change all the time.',
      first: 'Sort all the scores and show the first ten.',
      hurts: 'Sorting ten million scores takes over 200 million comparisons, only to use ten of the results. Then someone scores again.',
      idea: 'Keep a small **podium** that is always right. A newcomer must beat only one player: the weakest on it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Top k', md: 'The k best items, for example k = 10.' },
        { term: 'Heap', md: 'A box that hands you its smallest item quickly. The Heaps chapter opens it.' },
        { term: 'Feed', md: 'Posts of many people in one list, newest first.' },
        { term: 'Stale entry', md: 'An old value still inside the heap although it has changed since.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-scene-podium',
      caption: 'Each new score asks one question: am I better than the weakest here?',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is shown?', md: 'Ten names. The order of the other ten million interests nobody.' },
        { ask: 'What can a new score change?', md: 'It can only push out one of the ten. If it does not beat the weakest, nothing changes.' },
        { ask: 'Then what must be quick?', md: 'Finding the weakest of the ten, and replacing it. A min-heap of size ten has it on top.' },
        { ask: 'And a feed from 300 people?', md: 'Each one’s posts are already in order. So the newest of all is the newest of somebody. Compare 300 fronts, not all posts.' },
        { ask: 'So what is the method?', md: 'Keep only what can still be shown: a **heap of size k** for "the best k", and a **heap of fronts** for merging sorted lists.' },
      ],
    },
    {
      t: 'steps',
      title: 'A podium of 3: scores 50, 20, 70, 40, 90',
      items: [
        { title: '50, 20, 70', md: 'The podium is filling. The weakest is 20.' },
        { title: '40', md: 'It beats 20. Out goes 20. Now 40, 50, 70; the weakest is 40.' },
        { title: '90', md: 'It beats 40. Now 50, 70, 90.' },
        { title: 'What did we ask each time?', md: 'Only "who is the weakest here?" A **min-heap** answers that at once, and replacing the weakest costs O(log k).' },
      ],
    },
    {
      t: 'md',
      md: `## And a feed?

You follow 300 people. Each one’s posts are already sorted by time. The newest post overall must be the newest of **somebody**. So compare only 300 candidates, take the best, and let that person offer their next post.`,
    },
    {
      t: 'viz',
      algo: 'des-twitter',
      caption: 'Each user’s posts are sorted already. The heap holds one candidate per user; the newest candidate joins the feed and its user offers the next one.',
    },
    {
      t: 'idea',
      md: '**When you need only the best few, keep a small heap instead of sorting all.** Merging f sorted lists for the top 10 costs O(f + 10 log f); the top k of n scores costs O(n log k).',
      points: ['Feed: k-way merge with a max-heap by time', 'Top k: a min-heap of size k', 'Changes: push new entries, skip stale ones'],
    },
    {
      t: 'code',
      title: 'The top k scores with a min-heap of size k',
      code: {
        cpp: `long long topK(const unordered_map<int, long long>& score, int k) {
    priority_queue<long long, vector<long long>, greater<long long>> heap;   // smallest on top
    for (auto& [player, s] : score) {
        heap.push(s);
        if ((int)heap.size() > k) heap.pop();    // drop the weakest of the best k + 1
    }
    long long sum = 0;
    while (!heap.empty()) { sum += heap.top(); heap.pop(); }
    return sum;
}`,
        java: `long topK(Map<Integer, Long> score, int k) {
    PriorityQueue<Long> heap = new PriorityQueue<>();   // smallest on top
    for (long s : score.values()) {
        heap.add(s);
        if (heap.size() > k) heap.poll();        // drop the weakest of the best k + 1
    }
    long sum = 0;
    for (long s : heap) sum += s;
    return sum;
}`,
        python: `def top_k(score, k):
    heap = []                                    # smallest on top
    for s in score.values():
        heapq.heappush(heap, s)
        if len(heap) > k:
            heapq.heappop(heap)                  # drop the weakest of the best k + 1
    return sum(heap)
# or simply: sum(heapq.nlargest(k, score.values()))`,
        js: `// JavaScript has no heap; for a small k, keep a sorted array of the best k
function topK(score, k) {
  const best = [];                               // ascending; best[0] is the weakest
  for (const s of score.values()) {
    if (best.length === k && s <= best[0]) continue;
    let i = best.length; best.push(s);
    while (i > 0 && best[i - 1] > s) { best[i] = best[i - 1]; i--; }
    best[i] = s;
    if (best.length > k) best.shift();
  }
  return best.reduce((a, b) => a + b, 0);
}`,
        c: `/* a min-heap of size k: heap[0] is the weakest of the best k */
long long top_k(long long *score, int n, int k) {
    hn = 0;
    for (int i = 0; i < n; i++) {
        hpush(score[i]);
        if (hn > k) hpop();                      /* drop the weakest of the best k + 1 */
    }
    long long sum = 0;
    for (int i = 0; i < hn; i++) sum += heap[i];
    return sum;
}`,
      },
    },
    {
      t: 'viz',
      algo: 'des-top-k',
      caption: 'The weakest of the current best k sits on top, ready to be thrown out by a better score.',
    },
    {
      t: 'md',
      md: `
        ## A heap cannot change its middle

        A price correction changes an old entry somewhere inside the heap. Instead of finding it, push the new entry and leave the old one. When a stale entry reaches the top, compare it with the true price and throw it away.
      `,
    },
    {
      t: 'viz',
      algo: 'des-stock',
      ask: [{ at: 'update', nth: 5, q: 'des-q-ask-stale' }],
      caption: 'Each entry is pushed once and popped at most once, so the stale work is paid for in advance.',
    },
    {
      t: 'md',
      md: `
        ## Suggestions as you type

        Sort the product names once. All names starting with a prefix sit together, beginning where the prefix itself would be inserted: one binary search per letter.
      `,
    },
    {
      t: 'viz',
      algo: 'des-autocomplete',
      caption: 'Once a prefix matches nothing, every longer prefix matches nothing too.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The best 2',
          ask: 'Scores 3 8 5 1 9 arrive. Which two are on the podium after each?',
          work: ['3; 3 8.', '5 beats 3: 5 8. 1 changes nothing.', '9 beats 5: 8 9.'],
          answer: '8 and 9',
        },
        {
          title: 'The newest 3 posts',
          ask: 'Asha posted at 9 and 4, Ravi at 7 and 6. Which come first?',
          work: ['Fronts 9 and 7: take 9, Asha offers 4.', '7, Ravi offers 6. Take 6.'],
          answer: '9, 7, 6',
        },
        {
          title: 'A corrected price',
          ask: 'A heap holds 90 (time 1) and 70 (time 2). Time 1 is corrected to 60. What is the maximum?',
          work: ['Add 60 (time 1), leave the 90 inside.', 'The top says 90, but time 1 is now 60: throw it away.', 'Next: 70 (time 2) is still true.'],
          answer: '70',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Trending lists', md: 'The most searched words of the day are a top k by count.' },
        { place: 'Order books', md: 'A stock exchange needs the best buy and sell price at every moment, while orders keep changing.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Heaps in this chapter',
      md: 'If heaps are new to you, think of one as a box that always hands you the smallest item quickly. The Heaps chapter opens the box.',
    },
    {
      t: 'check',
      ids: ['des-q-ask-stale', 'des-q-feed-merge', 'des-q-feed-cost', 'des-q-topk-heap', 'des-q-topk-trace', 'des-q-stock-current', 'des-q-auto-trace'],
    },
    {
      t: 'deeper',
      title: 'Feeds at scale',
      blocks: [
        {
          t: 'md',
          md: `
            **Fan-out on read** (this lesson) merges at the moment someone opens the feed: cheap posts, expensive reads. **Fan-out on write** copies each new post into every follower's stored feed: cheap reads, but a celebrity with millions of followers makes one post cost millions of writes. Real systems mix them: push for ordinary users, pull for celebrities at read time.
          `,
        },
        {
          t: 'md',
          md: `
            **Leaderboards at scale** keep scores in an ordered structure so ranks and top k are O(log n): Redis sorted sets (a skip list plus a hash map), or an order-statistics tree. For "trending in the last hour", combine a sliding window of counts with a heap, or use approximate counters (Count-Min Sketch, Space-Saving) when the number of distinct items is huge.

            **Autocomplete at scale** uses a trie whose nodes store their top suggestions, rebuilt offline from search logs.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 8. Cheatsheet ═══════════════════════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Design problems cheatsheet',
  summary: 'Which state answers which calls, the templates to write from memory, and the cost of every design in the chapter.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
        ## If the calls say X, think Y

        | the calls need | think |
        |---|---|
        | look up by key | hash map |
        | evict the least recently used | hash map + doubly linked list |
        | evict the least frequently used | buckets of LRU lists + minf |
        | max or min of counts that move by one | sorted list of count buckets |
        | delete and pick at random | array + map, move the last into the hole |
      `,
    },
    {
      t: 'md',
      md: `
        | the calls need | think |
        |---|---|
        | events in the last w seconds | queue, drop the expired front |
        | at most k per user per window | a queue per user, log allowed only |
        | bursts with an average rate | token bucket, refill lazily |
        | value at time t | append history, binary search |
        | newest across many sorted lists | k-way merge with a heap |
        | top k of many | min-heap of size k |
        | max after corrections | heap with lazy deletion |
      `,
    },
    {
      t: 'md',
      md: `
        ## Templates

        1. **LRU**: get → move to back; put new → append, evict front if over.
        2. **LFU touch**: bucket f → back of f + 1; if f emptied and was minf, minf++.
        3. **BST iterator**: pushLeft(root); next = pop, pushLeft(right).
        4. **Randomized set remove**: arr[i] = last; pos[last] = i; pop.
        5. **Window count**: while front ≤ t − w: pop; answer size.
        6. **Lazy heap**: while top is stale: pop.
      `,
    },
    {
      t: 'complexity',
      title: 'The whole chapter, one ledger',
      rows: [
        { op: 'LRU get / put', time: 'O(1)', space: 'O(cap)', note: 'hash map + doubly linked list' },
        { op: 'LFU get / put', time: 'O(1)', space: 'O(cap)', note: 'buckets by count + minf' },
        { op: 'max / min counts (all O(1))', time: 'O(1)', space: 'O(keys)' },
        { op: 'peeking, zigzag, RLE iterators', time: 'O(1) amortised', space: 'O(1) to O(k)' },
        { op: 'nested-list and BST iterators', time: 'O(1) amortised', space: 'O(depth)' },
        { op: 'hash map (chaining or probing)', time: 'O(1) average', space: 'O(n)', note: 'O(n) worst case' },
        { op: 'randomized set', time: 'O(1) average', space: 'O(n)' },
        { op: 'hit counter, sliding log', time: 'O(1) amortised', space: 'O(hits in window)' },
        { op: 'token bucket', time: 'O(1)', space: 'O(1)' },
        { op: 'time map get, snapshot get', time: 'O(log n)', space: 'O(sets)' },
        { op: 'news feed of 10', time: 'O(f + 10 log f)', space: 'O(f)' },
        { op: 'top k of n', time: 'O(n log k)', space: 'O(k)' },
        { op: 'lazy-deletion heap', time: 'O(log n) amortised', space: 'O(updates)' },
        { op: 'search suggestions', time: 'O(log n) per letter', space: 'O(n)', note: 'after one sort' },
      ],
    },
    {
      t: 'check',
      ids: ['des-q-cheat-match', 'des-q-cheat-lru-list', 'des-q-cheat-cost', 'des-q-cheat-limiter', 'des-q-cheat-random', 'des-q-cheat-heap'],
    },
    {
      t: 'deeper',
      title: 'The interview checklist',
      blocks: [
        {
          t: 'md',
          md: `
            Before you say "done" on a design problem:

            - **Calls and costs** stated for every method, including which is most frequent.
            - **Missing keys**: get on an absent key, remove of an absent key, dec of an absent key.
            - **Updates count as uses** in LRU and LFU.
            - **Evict before insert** when full, and never evict the key being updated.
            - **Every map entry removed** when its node is removed.
            - **Boundaries**: is the window (t − w, t] or [t − w, t]? Say it.
            - **Ties** in heaps and top k: by time, by name, by recency.
            - **64-bit** balances, totals and token refills.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 9. Chapter test ═══════════════════════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Design problems: chapter test',
  summary: 'Sixteen mixed questions from the whole chapter: cache traces, iterators, hash tables, rate limiters and heaps.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `
        Sixteen questions from every lesson, mixed. Answer from memory first, then read the explanation of any you miss and go back to that lesson.
      `,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'des-q-test-lru', 'des-q-test-lru-cost', 'des-q-test-lfu', 'des-q-test-allone', 'des-q-test-bst',
        'des-q-test-flatten', 'des-q-test-probe', 'des-q-test-chain', 'des-q-test-random', 'des-q-test-hits',
        'des-q-test-bucket', 'des-q-test-time', 'des-q-test-snapshot', 'des-q-test-feed', 'des-q-test-topk',
        'des-q-test-pattern',
      ],
    },
  ],
}
