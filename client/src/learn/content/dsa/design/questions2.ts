import type { Question } from '../../../questions/types'

const T = 'design'

/* Questions for lessons 5 to 7: hash maps, rate limiters and time-based stores, feeds and leaderboards. */
export const questions2: Question[] = [
  // ── hash-map
  {
    id: 'des-q-ask-chain', topic: T, page: 'hash-map', kind: 'numeric', difficulty: 'easy',
    title: 'Walking one chain',
    prompt: 'With 5 buckets and h(k) = k mod 5, keys 1, 6 and 11 were put in that order, so bucket 1 holds 1, 6, 11. get 6 walks the chain from its start. How many entries does it compare?',
    answer: 2,
    explain: 'It compares key 1 (no), then key 6 (yes): 2 comparisons. No other bucket is looked at; that is why a good hash spreads keys over many buckets.',
  },
  {
    id: 'des-q-ask-probe', topic: T, page: 'hash-map', kind: 'numeric', difficulty: 'medium',
    title: 'A long miss',
    prompt: 'A table of 7 slots holds 10, 3, 17 and 24 in slots 3, 4, 5 and 6 (all have home slot 3). How many slots does find 31 look at?',
    answer: 5,
    explain: '31 mod 7 = 3. Slots 3, 4, 5 and 6 hold other numbers; the walk wraps to slot 0, which is empty, so 31 is missing: 5 probes. Clustering makes misses expensive.',
  },
  {
    id: 'des-q-hash-load', topic: T, page: 'hash-map', kind: 'mcq', difficulty: 'medium',
    title: 'When to grow',
    prompt: 'A chaining hash map has 1,000 buckets and 1,500 keys, with a good hash. What happens to the average cost of get, and what do real maps do?',
    options: ['Chains average 1.5 entries; maps double the buckets and rehash once the load passes a threshold', 'get becomes O(n); maps refuse new keys', 'Nothing: chaining cost never depends on the load', 'Chains average 1,500 entries; maps sort each chain'],
    answer: 0,
    explain: 'The load α = 1500 / 1000 = 1.5 is the average chain length, so a get still costs O(1 + α). Java’s HashMap doubles at 0.75; one rehash is O(n), but doubling keeps it O(1) amortised per insert.',
  },
  {
    id: 'des-q-hash-worst', topic: T, page: 'hash-map', kind: 'mcq', difficulty: 'medium',
    title: 'The worst case',
    prompt: 'A map uses h(k) = k mod 1000, and every key inserted is a multiple of 1000. What does each operation cost?',
    options: ['O(n): every key lands in bucket 0, one long chain', 'O(1): there are many buckets', 'O(log n)', 'It crashes'],
    answer: 0,
    explain: 'All keys share one bucket, so the map is a linked list in disguise. That is why real maps mix the bits of the hash, use random seeds, or (in Java) turn long chains into balanced trees.',
  },
  {
    id: 'des-q-hash-delete', topic: T, page: 'hash-map', kind: 'mcq', difficulty: 'hard',
    title: 'Deleting with linear probing',
    prompt: 'With linear probing, 10 sits in slot 3 and 17 (home slot 3) sits in slot 4. If remove 10 simply empties slot 3, what goes wrong?',
    options: ['find 17 stops at the empty slot 3 and wrongly says missing', 'Nothing', '17 moves to slot 3 by itself', 'insert 10 would fail'],
    answer: 0,
    explain: 'A search stops at the first empty slot. 17’s path starts at slot 3, so emptying it hides 17. Real tables put a tombstone there: searches walk past it, inserts may reuse it.',
  },
  {
    id: 'des-q-hash-random', topic: T, page: 'hash-map', kind: 'array', difficulty: 'easy',
    title: 'Fill the hole',
    prompt: 'A randomized set’s array is [4, 7, 2, 9]. remove 7 is called. What is the array afterwards?',
    answer: [4, 9, 2],
    explain: '7 is at index 1. The last element, 9, moves into index 1 and the array shrinks by one: [4, 9, 2]. pos[9] becomes 1. Shifting 2 and 9 left would be O(n).',
  },
  {
    id: 'des-q-hash-twosum', topic: T, page: 'hash-map', kind: 'mcq', difficulty: 'medium',
    title: 'Two sum as a class',
    prompt: 'add 1, add 3, add 5, find 4, find 7, find 6, add 3, find 6. What do the four finds return?',
    options: ['true, false, true, true', 'true, false, true, false', 'true, true, true, true', 'false, false, true, true'],
    answer: 0,
    explain: '1 + 3 = 4: true. No pair makes 7 (sums are 4, 6, 8): false. 1 + 5 = 6: true. After the second 3, 3 + 3 = 6 also works (two copies): true either way.',
  },

  // ── rate-limiters
  {
    id: 'des-q-ask-hits', topic: T, page: 'rate-limiters', kind: 'numeric', difficulty: 'easy',
    title: 'One second later',
    prompt: 'Hits came at 1, 2, 3 and 300, and count 300 returned 4. Now count 301 is called. What does it return?',
    answer: 3,
    explain: 'The window for 301 is (1, 301]. The hit at 1 is now outside (1 ≤ 301 − 300) and is dropped from the front. 2, 3 and 300 remain: 3.',
  },
  {
    id: 'des-q-rate-boundary', topic: T, page: 'rate-limiters', kind: 'numeric', difficulty: 'easy',
    title: 'Exactly 300 seconds',
    prompt: 'The only hit was at time 100. count 400 is called, with the window (t − 300, t]. What does it return?',
    answer: 0,
    explain: 'The window is (100, 400]: open at 100, so the hit at exactly 100 is out. Say which end is open before coding; it decides < or ≤ in the drop loop.',
  },
  {
    id: 'des-q-rate-refused', topic: T, page: 'rate-limiters', kind: 'numeric', difficulty: 'hard',
    title: 'Refused requests do not count',
    prompt: 'At most k = 2 requests per user in any (t − 10, t]. Ann sends requests at 1, 2, 3, 11 and 12. How many are allowed?',
    answer: 4,
    explain: '1 and 2 are allowed; 3 is refused (two in the window) and is not logged. At 11 the window (1, 11] holds only 2: allowed. At 12, (2, 12] holds only 11: allowed. Logging the refused 3 would wrongly refuse 11.',
  },
  {
    id: 'des-q-rate-bucket', topic: T, page: 'rate-limiters', kind: 'numeric', difficulty: 'medium',
    title: 'A token bucket',
    prompt: 'C = 5 tokens, r = 1 per second, full at time 0. Requests (time, cost): (0, 3), (0, 3), (2, 3), (2, 1), (9, 5), (9, 1). How many are allowed?',
    answer: 4,
    explain: '(0,3): 5 → 2, allowed. (0,3): only 2, refused. (2,3): refill to 4, → 1, allowed. (2,1): → 0, allowed. (9,5): refill to 5 (capped), → 0, allowed. (9,1): 0, refused. Four allowed.',
  },
  {
    id: 'des-q-rate-fixed', topic: T, page: 'rate-limiters', kind: 'mcq', difficulty: 'medium',
    title: 'The fixed window’s flaw',
    prompt: 'A limiter allows 100 requests per calendar minute (a counter reset at :00). What is its weakness?',
    options: ['A user can send 100 at 0:59 and 100 at 1:00: 200 in two seconds', 'It cannot count above 100', 'It uses O(n) memory per user', 'It refuses the first request of each minute'],
    answer: 0,
    explain: 'The counter forgets everything at the edge, so a burst straddling it gets twice the limit. A sliding log is exact; a sliding window counter or a token bucket fixes it in O(1) memory.',
  },
  {
    id: 'des-q-time-search', topic: T, page: 'rate-limiters', kind: 'mcq', difficulty: 'easy',
    title: 'Values in the past',
    prompt: 'A key was set to red at time 1, blue at 4 and gold at 7. What do get 5, get 7 and get 0 return?',
    options: ['blue, gold, nothing', 'gold, gold, red', 'blue, blue, nothing', 'red, gold, red'],
    answer: 0,
    explain: 'get t returns the last value set at or before t. At 5 that is blue (set at 4). At 7, gold was set exactly then. At 0 nothing had been set yet.',
  },
  {
    id: 'des-q-snap-trace', topic: T, page: 'rate-limiters', kind: 'array', difficulty: 'medium',
    title: 'A snapshot array',
    prompt: 'Two cells, both 0. set 0 5, snap, set 0 6, snap, set 0 7, then get 0 0, get 0 1, get 1 1. List the three results.',
    answer: [5, 6, 0],
    explain: 'Snapshot 0 saw 5, snapshot 1 saw 6; the 7 is recorded for snapshot 2, not yet taken. Cell 1 was never set, so it reads its start value, 0.',
  },

  // ── feeds-leaderboards
  {
    id: 'des-q-ask-stale', topic: T, page: 'feeds-leaderboards', kind: 'mcq', difficulty: 'medium',
    title: 'After a correction',
    prompt: 'Prices: time 1 → 10, time 2 → 5, time 3 → 8, then time 1 is corrected to 3. The heap holds 10@1, 8@3, 5@2, 3@1. What does max do?',
    options: ['Pops the stale 10@1, then returns 8', 'Returns 10', 'Returns 3', 'Rebuilds the heap, then returns 8'],
    answer: 0,
    explain: 'The top 10@1 no longer matches price[1] = 3, so it is stale: pop it. The new top 8@3 matches price[3]: the answer is 8. Nothing was searched or rebuilt.',
  },
  {
    id: 'des-q-feed-merge', topic: T, page: 'feeds-leaderboards', kind: 'array', difficulty: 'medium',
    title: 'Merge a feed',
    prompt: 'Post ids equal their times. User 1 posted 1, 3, 6; user 2 posted 2, 5, 8; user 3 posted 4, 7. User 1 follows only user 2. List the 4 newest posts in user 1’s feed.',
    answer: [8, 6, 5, 3],
    explain: 'Merge user 1’s and user 2’s lists, newest first: 8, 6, 5, 3, 2, 1. User 3 is not followed, so 7 and 4 are not in the feed.',
  },
  {
    id: 'des-q-feed-cost', topic: T, page: 'feeds-leaderboards', kind: 'mcq', difficulty: 'medium',
    title: 'Fan-out on write',
    prompt: 'A feed system copies each new post into every follower’s stored feed. What is the problem with a celebrity who has 50 million followers?',
    options: ['One post costs 50 million writes', 'Their followers cannot read the feed', 'Reading the feed becomes a k-way merge', 'Nothing: writes are free'],
    answer: 0,
    explain: 'Fan-out on write makes reads cheap but writes proportional to the number of followers. Real systems push posts for ordinary users and merge celebrities’ posts at read time.',
  },
  {
    id: 'des-q-topk-heap', topic: T, page: 'feeds-leaderboards', kind: 'mcq', difficulty: 'medium',
    title: 'Why a min-heap for the largest?',
    prompt: 'To keep the k largest scores while walking n scores, why use a min-heap of size k?',
    options: ['Its top is the weakest of the best k, the one to throw out when a better score comes', 'A min-heap is faster than a max-heap', 'It sorts the scores', 'It keeps the smallest k scores'],
    answer: 0,
    explain: 'The decision at each step is "does this score beat the worst of my best k?". The min-heap keeps that worst one on top: O(log k) per score, O(n log k) total.',
  },
  {
    id: 'des-q-topk-trace', topic: T, page: 'feeds-leaderboards', kind: 'numeric', difficulty: 'easy',
    title: 'Top three',
    prompt: 'Scores 73 56 39 51 4 88 60 go through a min-heap of size 3. What is the sum of the heap at the end?',
    answer: 221,
    explain: 'The heap ends with the three largest: 88, 73 and 60. 88 + 73 + 60 = 221.',
  },
  {
    id: 'des-q-stock-current', topic: T, page: 'feeds-leaderboards', kind: 'numeric', difficulty: 'easy',
    title: 'The current price',
    prompt: 'update 5 10, update 2 30, update 5 7, then current. What is printed?',
    answer: 7,
    explain: 'current is the price at the latest time seen, which is 5. Its price was corrected to 7. The last record received (time 5) happens to be the latest here, but the rule is the time, not the arrival order.',
  },
  {
    id: 'des-q-auto-trace', topic: T, page: 'feeds-leaderboards', kind: 'mcq', difficulty: 'medium',
    title: 'Suggestions for “mou”',
    prompt: 'Products: mobile, mouse, moneypot, monitor, mousepad. After typing “mou”, which suggestions are shown?',
    options: ['mouse, mousepad', 'mobile, moneypot, monitor', 'mouse, mousepad, mobile', 'mousepad'],
    answer: 0,
    explain: 'Sorted: mobile, moneypot, monitor, mouse, mousepad. The first word ≥ “mou” is mouse; reading on, mouse and mousepad start with “mou”, and there is nothing after them.',
  },
]
