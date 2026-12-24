import type { Page } from '../../../types'

/* Hashing: how a hash table works inside, and sets and maps. */

export const whatIsHashing: Page = {
  id: 'what-is-hashing',
  title: 'What hashing is, and why it exists',
  summary: 'Work out where a thing must be from the thing itself, and you never have to search for it. That one idea is hashing.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `You go to a courier office to collect a parcel. Three hundred parcels are waiting. You say your phone number, and the clerk walks **straight to one shelf** and picks yours up. How did they not search all 300?`,
    },
    {
      t: 'md',
      md: `## The slow ways first

- **One big heap.** Pick up parcels one by one until yours turns up. With 300 parcels that is about 150 checks on average, and 300 when yours is last.
- **A sorted row.** Keep parcels in phone-number order and halve the row each time. Finding takes about 9 checks, but every new parcel means shifting others to make room.

The office gets new parcels and new customers all day. It needs **both** storing and finding to be quick.`,
    },
    {
      t: 'md',
      md: `## The clerk's trick

There are ten shelves, numbered 0 to 9, and one rule: **a parcel goes on the shelf that matches the last digit of its phone number.**

- **To store** 5518: the last digit is 8, so put it on shelf 8.
- **To find** 5518: the last digit is 8, so look on shelf 8 and nowhere else.

The same rule is used both times. So the parcel is always where the rule says it is.`,
    },
    {
      t: 'viz',
      algo: 'hash-parcels',
      caption: 'First the heap, then the shelves, looking for the same parcel. Compare the two counters at the end.',
      ask: [{ at: 'shelf', nth: 1, q: 'hash-q-parcel-shelf' }],
    },
    {
      t: 'md',
      md: `## The same office inside a computer

| In the office | In the program | Here |
|---|---|---|
| phone number | the **key** | 5518 |
| shelves | an array of **buckets** | 10 of them |
| "take the last digit" | the **hash function** | key mod 10 |
| the whole office | the **hash table** | |

An array can jump to cell 8 in one step, but only if you know the number 8. The hash function supplies it: it **turns any key into an array index**.`,
    },
    {
      t: 'idea',
      md: '**Do not search for a thing: calculate where it must be.** Store with a rule, and find with the same rule.',
      points: ['A hash function turns a key into a bucket number', 'Storing and finding both follow that number', 'You only ever look inside one bucket'],
    },
    {
      t: 'md',
      md: `## What you give up

Nothing is free, and knowing the price tells you when to use it:

- **Sharing.** Two numbers can end in 8. That is a *collision*, and the next lessons show how tables handle it.
- **Order.** Shelves follow the last digit, so "who has the next higher number?" is no longer easy.
- **Space.** You need enough shelves, or each one turns back into a heap.`,
    },
    {
      t: 'md',
      md: `## Where you already use it

- **Logging in:** finding your row among millions of usernames.
- **A browser cache:** "do I already have this picture?", asked by its address.
- **Python's dict, JavaScript's Map, Java's HashMap:** all hash tables.
- **Finding duplicates**, counting votes or words, matching orders to customers.

The sign to watch for: you keep asking **"have I seen this?"** or **"what goes with this?"**`,
    },
    { t: 'check', ids: ['hash-q-why-same-rule', 'hash-q-heap-vs-shelf', 'hash-q-hash-order-lost', 'hash-q-office-match'] },
  ],
}

export const hashFunctions: Page = {
  id: 'hash-functions',
  title: 'Hash functions',
  summary: 'Turn any key into a bucket number, so a lookup jumps straight to one small place instead of scanning everything.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `A college has 50,000 roll numbers. Is roll number **20417** enrolled? Scanning the list takes 50,000 checks. A sorted list and binary search take about 16. A **hash table** answers in about **one** step. This lesson shows the trick.`,
    },
    {
      t: 'md',
      md: `## What we need from the rule

An array finds cell 6 instantly, but only for small index numbers. Keys are not like that:

- roll numbers can be as large as 20,417, or 10 digits long;
- a key may not be a number at all, like the name "asha".

Giving every possible 10-digit number its own cell would need ten billion cells to store a few thousand students. So we use a **small** array and a rule that squeezes any key into its range.`,
    },
    {
      t: 'md',
      md: `## The simplest rule: the remainder

Divide by the number of buckets m and keep the **remainder**. It is always between 0 and m − 1, which is exactly the range of indices.

With m = 7 buckets:

- 12 ÷ 7 leaves 5, so 12 goes to bucket 5.
- 7 ÷ 7 leaves 0, so 7 goes to bucket 0.

In code this is \`k % m\`, read "k mod m". The courier's "last digit" was the same rule with m = 10.`,
    },
    {
      t: 'viz',
      algo: 'hash-buckets',
      caption: 'Each key goes to bucket k mod 7. Watch where 30 goes, and what happens when 19 lands on a bucket that is already taken.',
      ask: [{ at: 'hash', nth: 3, q: 'hash-q-bucket-30' }],
    },
    {
      t: 'md',
      md: `A **hash function** turns a key into a bucket number between 0 and m − 1. To store a key, put it in its bucket. To find it later, compute the same number and look **only in that bucket**.

Two keys in one bucket is a **collision**. Collisions cannot be avoided (more keys than buckets), so every hash table has a plan for them. The next two lessons show the two plans.`,
    },
    {
      t: 'idea',
      md: 'A hash function sends every key to one bucket, **so a lookup checks one bucket, not the whole collection**.',
      points: ['Same key → always the same bucket', 'Different keys may collide', 'Good functions spread keys evenly'],
    },
    {
      t: 'md',
      md: `## What about words?

A computer stores each letter as a number (a = 97, b = 98, …), so a word can be turned into one number first.

- **Just add the letters?** Then "cab" and "abc" get the same total, and so does every rearrangement.
- **Multiply before each add.** Take the total so far, multiply it by 31, then add the next letter. Now the position of a letter matters.

The remainder then gives the bucket, as before.`,
    },
    {
      t: 'viz',
      algo: 'hash-string',
      caption: 'Strings are hashed letter by letter. Change "cab" to "abc": same letters, different hash, because position counts.',
    },
    {
      t: 'code',
      title: 'Hashing an integer and a string',
      code: {
        cpp: `int hashInt(long long k, int m) { return (int)(((k % m) + m) % m); }   // safe for negative k

long long hashStr(const string& s, long long m) {
    long long h = 0;
    for (char c : s) h = (h * 31 + (unsigned char)c) % m;
    return h;
}`,
        java: `static int hashInt(long k, int m) { return (int) Math.floorMod(k, (long) m); }

static long hashStr(String s, long m) {
    long h = 0;
    for (char c : s.toCharArray()) h = (h * 31 + c) % m;
    return h;
}`,
        python: `def hash_int(k, m):
    return k % m            # Python's % is never negative for m > 0

def hash_str(s, m):
    h = 0
    for c in s:
        h = (h * 31 + ord(c)) % m
    return h`,
        js: `const hashInt = (k, m) => ((k % m) + m) % m;   // JS % can be negative

function hashStr(s, m) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % m;
  return h;
}`,
        c: `int hash_int(long long k, int m) { return (int)(((k % m) + m) % m); }

long long hash_str(const char *s, long long m) {
    long long h = 0;
    for (; *s; s++) h = (h * 31 + (unsigned char)*s) % m;
    return h;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Negative keys',
      md: 'In C++, Java, JavaScript and C, `-3 % 7` is `-3`, not `4`. Use `((k % m) + m) % m` (or Java\'s `Math.floorMod`) or the index goes out of range.',
    },
    {
      t: 'md',
      md: `## Where hash functions work

- **Sharing load:** a website sends user k to server \`hash(k) % servers\`, so the same user reaches the same machine.
- **Checking downloads and passwords** also uses hashes, but *cryptographic* ones, built so nobody can find a key from its hash. Table hashes only need to be quick and even.`,
    },
    { t: 'check', ids: ['hash-q-same-key', 'hash-q-collision-why', 'hash-q-neg-mod', 'hash-q-string-order', 'hash-q-good-hash'] },
    {
      t: 'deeper',
      title: 'What makes a hash function good, and why collisions are certain',
      blocks: [
        {
          t: 'md',
          md: `**Must have.** Deterministic: the same key always gives the same number. Equal keys must hash equal (if two strings are equal, their hashes are equal).

**Want.** Spread: each bucket gets about n/m keys. Fast: O(length of the key).

**Collisions are certain.** With more possible keys than buckets, two keys must share a bucket (the pigeonhole principle). Even with fewer keys, collisions come early: with m buckets and keys spread at random, the chance that some two of n keys collide passes ½ at about $n \\approx 1.18\\sqrt{m}$, the birthday paradox. For m = 365 that is only 23 keys.`,
        },
        {
          t: 'derive',
          title: 'The polynomial hash of a string',
          lines: [
            { tex: 'h(s) = s_0 B^{L-1} + s_1 B^{L-2} + \\dots + s_{L-1}', why: 'each letter weighted by its position' },
            { tex: 'h \\leftarrow h \\cdot B + s_i', why: "Horner's rule: one multiply and one add per letter" },
            { tex: 'h \\leftarrow (h \\cdot B + s_i) \\bmod m', why: 'take the remainder each step, so numbers stay small; the result is the same' },
          ],
          result: 'O(L) time for a string of length L, and order matters: "ab" ≠ "ba".',
        },
        {
          t: 'md',
          md: `**Why mod a prime?** If m shares a factor with a pattern in the keys (all keys even and m even), only some buckets are ever used. A prime m has no factors to share. Real libraries use other tricks (multiply-shift, bit mixing) with the same goal: every bit of the key should affect the bucket.`,
        },
      ],
    },
  ],
}

export const chaining: Page = {
  id: 'chaining',
  title: 'Separate chaining',
  summary: 'Each bucket keeps a small list. Insert, find and delete hash the key, then walk only that one list.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Two keys landed in the same bucket. The simplest fix: let a bucket hold **a list** of keys. Java's \`HashMap\` and C++'s \`unordered_map\` both work this way.`,
    },
    {
      t: 'md',
      md: `## Why this happens at all

Put 8 keys into 7 buckets, and some bucket must hold two: there is simply no eighth bucket. So a collision is not a mistake in the hash function. It is normal, and the table needs a plan for it.

What must the plan guarantee?

- **Nothing is lost:** the second key must not overwrite the first.
- **Everything can be found again** by starting from its own bucket.`,
    },
    {
      t: 'md',
      md: `## The idea: a bucket is a small box, not a single seat

Think of a post office with pigeonholes, one per street. Letters for the same street share a hole. To find yours, go to your street's hole and flip through the few letters **in that hole only**.

A bucket works the same way:

1. Hash the key to get its bucket.
2. Look through that bucket's list, comparing the real keys.

Step 2 matters: sharing a bucket does not mean being equal.`,
    },
    {
      t: 'viz',
      algo: 'hash-chaining',
      initial: { ops: '+15 +8 +22 +10 +29 ?22 -8 ?8 +36' },
      caption: 'Every operation first hashes the key, then walks one chain. Count the comparisons when we look for 22.',
      ask: [{ at: 'hash', nth: 6, q: 'hash-q-chain-cmps' }],
    },
    {
      t: 'idea',
      md: 'Chaining stores colliding keys in a list per bucket, **so the cost of an operation is the length of one chain**.',
      points: ['Insert: hash, check the chain, append', 'Find and delete: hash, walk the chain', 'Short chains → O(1) on average'],
    },
    {
      t: 'code',
      title: 'A hash set with chaining',
      code: {
        cpp: `struct HashSet {
    vector<vector<int>> b;
    explicit HashSet(int m = 1009) : b(m) {}
    int h(int k) const { int m = b.size(); return ((k % m) + m) % m; }
    bool contains(int k) const {
        for (int x : b[h(k)]) if (x == k) return true;
        return false;
    }
    void add(int k) { if (!contains(k)) b[h(k)].push_back(k); }
    void remove(int k) {
        auto& c = b[h(k)];
        for (size_t i = 0; i < c.size(); i++)
            if (c[i] == k) { c[i] = c.back(); c.pop_back(); return; }
    }
};`,
        java: `class MyHashSet {
    List<List<Integer>> b = new ArrayList<>();
    MyHashSet(int m) { for (int i = 0; i < m; i++) b.add(new ArrayList<>()); }
    int h(int k) { return Math.floorMod(k, b.size()); }
    boolean contains(int k) { return b.get(h(k)).contains(k); }
    void add(int k) { if (!contains(k)) b.get(h(k)).add(k); }
    void remove(int k) { b.get(h(k)).remove(Integer.valueOf(k)); }
}`,
        python: `class MyHashSet:
    def __init__(self, m=1009):
        self.b = [[] for _ in range(m)]
    def contains(self, k):
        return k in self.b[k % len(self.b)]
    def add(self, k):
        if not self.contains(k):
            self.b[k % len(self.b)].append(k)
    def remove(self, k):
        c = self.b[k % len(self.b)]
        if k in c:
            c.remove(k)`,
        js: `class MyHashSet {
  constructor(m = 1009) { this.b = Array.from({ length: m }, () => []); }
  h(k) { const m = this.b.length; return ((k % m) + m) % m; }
  contains(k) { return this.b[this.h(k)].includes(k); }
  add(k) { if (!this.contains(k)) this.b[this.h(k)].push(k); }
  remove(k) {
    const c = this.b[this.h(k)], i = c.indexOf(k);
    if (i >= 0) { c[i] = c[c.length - 1]; c.pop(); }
  }
}`,
        c: `typedef struct Node { int k; struct Node *next; } Node;
#define M 1009
Node *bucket[M];
int h(int k) { return ((k % M) + M) % M; }
int contains(int k) {
    for (Node *p = bucket[h(k)]; p; p = p->next) if (p->k == k) return 1;
    return 0;
}
void add(int k) {
    if (contains(k)) return;
    Node *n = malloc(sizeof *n); n->k = k; n->next = bucket[h(k)];
    bucket[h(k)] = n;                       /* push at the front: O(1) */
}
void removek(int k) {
    for (Node **pp = &bucket[h(k)]; *pp; pp = &(*pp)->next)
        if ((*pp)->k == k) { Node *d = *pp; *pp = d->next; free(d); return; }
}`,
      },
    },
    {
      t: 'complexity',
      rows: [
        { op: 'insert, find, delete (average)', time: 'O(1 + n/m)', note: 'one hash + one short chain' },
        { op: 'insert, find, delete (worst)', time: 'O(n)', note: 'every key in one chain' },
        { op: 'memory', time: 'O(n + m)', space: 'chains + bucket array' },
      ],
    },
    {
      t: 'md',
      md: `## Is this really fast?

It depends on how long the lists get.

- 1,000 keys in 1,000 buckets: about 1 key per list.
- 1,000 keys in 10 buckets: about 100 per list, which is a slow search again.

So chaining is fast as long as there are **about as many buckets as keys**. Java's \`HashMap\` and C++'s \`unordered_map\` both watch this ratio; the load factor lesson shows how.`,
    },
    { t: 'check', ids: ['hash-q-chain-where', 'hash-q-chain-worst', 'hash-q-chain-avg', 'hash-q-chain-order'] },
    {
      t: 'deeper',
      title: 'Why the average chain has n/m keys',
      blocks: [
        {
          t: 'md',
          md: `Assume **simple uniform hashing**: each key goes to each of the m buckets with probability 1/m, independently. Call α = n/m the **load factor**.

For one bucket, each of the n keys lands in it with probability 1/m, so its expected length is n · (1/m) = α (linearity of expectation).

- **Unsuccessful search** walks one whole chain: expected α comparisons, plus 1 for the hash: Θ(1 + α).
- **Successful search** for a random stored key x: it compares x with the keys inserted after x into the same bucket, plus x itself. On average that is $1 + \\frac{n-1}{2m} \\le 1 + \\frac{\\alpha}{2}$.

So if the table keeps α ≤ a constant (the next lessons), every operation is **O(1) on average**. The worst case is still O(n): nothing stops all keys from hashing alike, which the pitfalls lesson shows.`,
        },
      ],
    },
  ],
}

export const openAddressing: Page = {
  id: 'open-addressing',
  title: 'Open addressing',
  summary: 'Keys live in the array itself; a taken slot sends us to the next slot on a probe path. Deletes leave tombstones.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `Chains cost a pointer per key and scatter keys around memory. **Open addressing** keeps every key inside one array: if your slot is taken, try the next one. Python's \`dict\` and Rust's \`HashMap\` work this way.`,
    },
    {
      t: 'md',
      md: `## The picture: your seat is taken

You walk into a cinema with seat 10 in mind. Someone is sitting there. You do not build a second storey on seat 10; you take **the next free seat**: 11, or 12.

Now a friend comes looking for you. They know you wanted 10, so they:

1. check seat 10: not you;
2. check 11, then 12: found.

What if they reach an **empty** seat first? Then you never came. If you had, you would have sat there.`,
    },
    {
      t: 'md',
      md: `## Turning it into rules

- **Insert:** start at slot h(k). While it is taken, move one to the right, going round at the end.
- **Find:** walk the same way. Stop when you see the key (found) or an empty slot (not here).

Both walks follow the same path, so a key is always met before the first empty slot. Everything in this lesson protects that one promise.`,
    },
    {
      t: 'viz',
      algo: 'hash-probing',
      caption: 'Linear probing: try h(k), h(k)+1, h(k)+2, … Watch 21 and 32 slide past 10, and what deleting 21 leaves behind.',
      ask: [{ at: 'hash', nth: 9, q: 'hash-q-probe-43' }],
    },
    {
      t: 'md',
      md: `**Probing.** The probe sequence decides which slot to try next:

| Scheme | i-th try | Note |
|---|---|---|
| linear | h(k) + i | simple and cache friendly, but forms clusters |
| quadratic | h(k) + i² | jumps break up clusters |
| double hashing | h(k) + i·h₂(k) | each key gets its own step |

**Deleting** cannot empty a slot: a search for 32 would stop at the gap and miss it. Leave a **tombstone** instead.`,
    },
    {
      t: 'idea',
      md: 'Open addressing stores keys in the array and **probes along a fixed path until it finds the key or an empty slot**.',
      points: ['Empty slot ends a search', 'Tombstone: keep searching, but insert may reuse it', 'Keep the table under about 70% full'],
    },
    {
      t: 'code',
      title: 'Linear probing (keys ≥ 0; −1 empty, −2 tombstone)',
      code: {
        cpp: `struct ProbeSet {
    vector<long long> t; int used = 0;            // used counts keys + tombstones
    explicit ProbeSet(int m) : t(m, -1) {}
    int slot(long long k) const {                 // where k is, or -1
        int m = t.size();
        for (int i = 0, s = k % m; i < m; i++, s = (s + 1) % m) {
            if (t[s] == -1) return -1;
            if (t[s] == k) return s;
        }
        return -1;
    }
    void add(long long k) {
        if (slot(k) >= 0) return;
        int m = t.size();
        for (int s = k % m;; s = (s + 1) % m)
            if (t[s] < 0) { if (t[s] == -1) used++; t[s] = k; return; }
    }
    void remove(long long k) { int s = slot(k); if (s >= 0) t[s] = -2; }
};`,
        java: `class ProbeSet {
    long[] t; ProbeSet(int m) { t = new long[m]; Arrays.fill(t, -1); }
    int slot(long k) {
        int m = t.length;
        for (int i = 0, s = (int) (k % m); i < m; i++, s = (s + 1) % m) {
            if (t[s] == -1) return -1;
            if (t[s] == k) return s;
        }
        return -1;
    }
    void add(long k) {
        if (slot(k) >= 0) return;
        int m = t.length;
        for (int s = (int) (k % m);; s = (s + 1) % m)
            if (t[s] < 0) { t[s] = k; return; }
    }
    void remove(long k) { int s = slot(k); if (s >= 0) t[s] = -2; }
}`,
        python: `EMPTY, TOMB = -1, -2
class ProbeSet:
    def __init__(self, m):
        self.t = [EMPTY] * m
    def slot(self, k):
        m = len(self.t); s = k % m
        for _ in range(m):
            if self.t[s] == EMPTY: return -1
            if self.t[s] == k: return s
            s = (s + 1) % m
        return -1
    def add(self, k):
        if self.slot(k) >= 0: return
        s = k % len(self.t)
        while self.t[s] >= 0:
            s = (s + 1) % len(self.t)
        self.t[s] = k
    def remove(self, k):
        s = self.slot(k)
        if s >= 0: self.t[s] = TOMB`,
        js: `class ProbeSet {
  constructor(m) { this.t = new Array(m).fill(-1); }
  slot(k) {
    const m = this.t.length;
    for (let i = 0, s = k % m; i < m; i++, s = (s + 1) % m) {
      if (this.t[s] === -1) return -1;
      if (this.t[s] === k) return s;
    }
    return -1;
  }
  add(k) {
    if (this.slot(k) >= 0) return;
    let s = k % this.t.length;
    while (this.t[s] >= 0) s = (s + 1) % this.t.length;
    this.t[s] = k;
  }
  remove(k) { const s = this.slot(k); if (s >= 0) this.t[s] = -2; }
}`,
        c: `#define M 2003
long long t[M];                     /* fill with -1 first */
int slot(long long k) {
    for (int i = 0, s = k % M; i < M; i++, s = (s + 1) % M) {
        if (t[s] == -1) return -1;
        if (t[s] == k) return s;
    }
    return -1;
}
void add(long long k) {
    if (slot(k) >= 0) return;
    int s = k % M;
    while (t[s] >= 0) s = (s + 1) % M;
    t[s] = k;
}
void removek(long long k) { int s = slot(k); if (s >= 0) t[s] = -2; }`,
      },
    },
    {
      t: 'md',
      md: `## Chains or probing?

| | Chaining | Open addressing |
|---|---|---|
| where keys live | lists beside the table | inside the array |
| nearly full table | slows down gently | slows down sharply |
| deleting | simple | needs tombstones |
| memory reads | jump to each list node | neighbours, already in the CPU cache |

Neighbouring slots are cheap to read, which is why many modern tables choose probing and simply keep more empty slots.`,
    },
    { t: 'check', ids: ['hash-q-tombstone', 'hash-q-probe-order', 'hash-q-cluster', 'hash-q-oa-full'] },
    {
      t: 'deeper',
      title: 'How many probes? Clustering and the 1/(1 − α) rule',
      blocks: [
        {
          t: 'md',
          md: `With load factor α = n/m < 1 and an idealised "uniform" probe sequence (every order of slots equally likely):

- **Unsuccessful search / insert:** the first slot is full with probability α, the second also with about α, and so on. Expected probes $\\le 1 + \\alpha + \\alpha^2 + \\dots = \\frac{1}{1-\\alpha}$.
- **Successful search:** averaging over insertion times gives $\\frac{1}{\\alpha}\\ln\\frac{1}{1-\\alpha}$.

At α = 0.5 that is 2 probes for a miss; at 0.9 it is 10. That is why open-addressing tables grow at around 0.7.

**Linear probing is worse than uniform.** A run of full slots grows faster the longer it is: a key hashing anywhere into the run joins its end (**primary clustering**). Knuth's analysis gives about $\\frac{1}{2}\\left(1 + \\frac{1}{(1-\\alpha)^2}\\right)$ probes for a miss. It still wins in practice at low α because neighbouring slots share a cache line.

**Quadratic probing** only reaches every slot if m is prime and α ≤ ½. **Double hashing** needs h₂(k) ≥ 1 and coprime with m (m prime does it).

**Tombstones pile up.** They count as full for searches, so a table with many deletes slows down until it is rebuilt (rehashed), which clears them.`,
        },
      ],
    },
  ],
}

export const loadFactor: Page = {
  id: 'load-factor',
  title: 'Load factor and rehashing',
  summary: 'Keep n/m small by doubling the table when it fills up. Each doubling is slow, but rare, so inserts stay O(1) on average.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A table with 8 buckets is fast for 8 keys. With 8,000 keys every chain holds about 1,000. The table must **grow** as keys arrive. But growing means moving every key. How can that still be O(1)?`,
    },
    {
      t: 'md',
      md: `## Feel the problem

Think of a school with 8 classrooms.

- **8 students:** one per room. Finding someone is instant.
- **80 students:** ten per room. Fine, but slower.
- **8,000 students:** a thousand per room. Knowing the room hardly helps.

What changed is not the number of students but **students per room**. For a table this is the **load factor**: keys ÷ buckets, written n/m. It is the average number of keys you meet in one bucket.`,
    },
    {
      t: 'md',
      md: `## The fix, and its catch

When it gets crowded, build a bigger school. But the room rule was "number mod 8". With 16 rooms it becomes "number mod 16", so **every student must be placed again**: 13 moves from room 5 to room 13.

That is one expensive day. The question is how often it happens:

- Add **one** room each time: you move everybody, every time.
- **Double** the rooms: after moving 1,000 people, the next move is 1,000 arrivals away.`,
    },
    {
      t: 'viz',
      algo: 'hash-rehash',
      caption: 'The table starts with 2 buckets and doubles whenever n/m goes above 0.75. Keep an eye on the meter of total writes.',
      ask: [{ at: 'check', nth: 3, q: 'hash-q-grow-to' }],
    },
    {
      t: 'idea',
      md: 'Keep the **load factor n/m below a limit by doubling m and re-inserting every key**: rare and expensive, but O(1) per insert on average.',
      points: ['Grow by a factor (×2), never by a constant (+10)', 'Every key moves: its bucket depends on m', 'Total work for n inserts is under 3n'],
    },
    {
      t: 'code',
      title: 'Grow before it gets crowded',
      code: {
        cpp: `// C++: unordered_map grows on its own; you can tune or pre-size it
unordered_map<int, int> mp;
mp.max_load_factor(0.7f);      // grow when size / bucket_count > 0.7
mp.reserve(200000);            // room for 200,000 keys: no rehash while filling`,
        java: `// Java: HashMap(initialCapacity, loadFactor); default load factor 0.75
Map<Integer, Integer> mp = new HashMap<>(1 << 18, 0.75f); // no resize up to ~196,000 keys`,
        python: `# Python: dict grows by itself (it keeps itself at most about 2/3 full);
# there is no reserve. Building it in one go is the fastest way:
mp = dict.fromkeys(keys, 0)`,
        js: `// JavaScript: Map grows by itself; there is no reserve.
const mp = new Map(keys.map((k) => [k, 0]));`,
        c: `/* C: you grow it yourself. Double when n * 4 > m * 3 (load > 0.75). */
void maybe_grow(void) {
    if (n * 4 <= m * 3) return;
    Node **old = bucket; int om = m;
    m *= 2; bucket = calloc(m, sizeof(Node *));
    for (int b = 0; b < om; b++)
        for (Node *p = old[b], *nx; p; p = nx) {
            nx = p->next; int nb = p->k % m;
            p->next = bucket[nb]; bucket[nb] = p;   /* relink, no new memory */
        }
    free(old);
}`,
      },
    },
    {
      t: 'md',
      md: `## Where this shows up

- **You know the size?** Reserve it first. Reading 2 lakh rows into a map with \`reserve(200000)\` avoids every move on the way.
- **A sudden pause.** One insert in thousands is slow because it triggers the move. Redis, which must answer quickly every time, moves a few keys per operation instead.
- **Growing arrays** (\`vector\`, \`ArrayList\`, Python lists) use exactly the same doubling trick.`,
    },
    { t: 'check', ids: ['hash-q-alpha', 'hash-q-grow-factor', 'hash-q-reserve', 'hash-q-rehash-why'] },
    {
      t: 'deeper',
      title: 'Proof: n inserts cost O(n) in total',
      blocks: [
        {
          t: 'derive',
          title: 'Count every key ever written',
          lines: [
            { tex: '\\text{inserts} = n', why: 'each new key is written once' },
            { tex: '\\text{moves} \\le 1 + 2 + 4 + \\dots + 2^{k}', why: 'the table doubles; a rehash at size 2^j moves at most 2^j keys' },
            { tex: '2^{k} < n', why: 'the last rehash happened while the table held fewer than n keys' },
            { tex: '\\text{moves} < 2^{k+1} < 2n', why: 'a geometric series is under twice its largest term' },
            { tex: '\\text{total} < n + 2n = 3n', why: 'add the two' },
          ],
          result: 'O(n) for n inserts: O(1) amortised per insert, though one insert alone can take O(n).',
        },
        {
          t: 'md',
          md: `**Why not grow by a constant?** Growing by +c buckets means a rehash every c inserts, each moving up to n keys: about n²/(2c) moves in total, O(n) per insert.

**Shrinking.** If many keys are deleted, halve the table when α drops below ¼ (not ½, or one insert and one delete at the boundary would rehash every time).

**Latency.** The amortised bound hides one slow insert. Systems that cannot pause (databases, games) grow **incrementally**: keep both tables and move a few keys on every operation.`,
        },
      ],
    },
  ],
}

export const setsMaps: Page = {
  id: 'sets-maps',
  title: 'Sets and maps in five languages',
  summary: 'The hash set answers "have I seen it?" and the hash map answers "what do I know about it?", each in O(1) on average.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `You will rarely build a hash table yourself. Every language ships two: a **set** (is x present?) and a **map** (what value goes with key x?). Knowing them cold turns many O(n²) solutions into O(n).`,
    },
    {
      t: 'md',
      md: `## Two questions, two tools

At a school gate the guard keeps a list of who has entered. There are only two things people ask:

- **"Has Asha come in?"** Yes or no. The guard needs only the names: a **set**.
- **"When did Asha come in?"** The guard needs a note beside each name: a **map** from name to time.

A set is a map without the notes. Inside, both are the hash table you have just built.`,
    },
    {
      t: 'md',
      md: `## The habit that makes code slow

Many slow programs contain this hidden loop: *for each value, look back through all earlier values to see if it was there.*

For 10⁵ values that is about 5 × 10⁹ looks. Yet you only wanted to know one thing: **seen it, or not?**

So remember as you go:

1. Keep an empty set.
2. For each value, ask the set.
3. Then add the value to it.

One question per value, 10⁵ in all.`,
    },
    {
      t: 'viz',
      algo: 'hash-seen',
      caption: 'Find the first value that appears twice. One pass, one set lookup per value: no looking back over the array.',
      ask: [{ at: 'add', nth: 7, q: 'hash-q-first-repeat' }],
    },
    {
      t: 'idea',
      md: 'A **set** remembers what you have seen; a **map** remembers a fact about each key. **Both answer in O(1) on average.**',
      points: ['Replace "search the array again" with a lookup', 'A map can store an index, a count or a list', 'Ordered (tree) versions cost O(log n) but keep keys sorted'],
    },
    {
      t: 'code',
      title: 'The everyday operations',
      code: {
        cpp: `unordered_set<int> seen;             // set
seen.insert(5);  bool has = seen.count(5);  seen.erase(5);
unordered_map<string, int> age;      // map
age["asha"] = 19;                    // insert or overwrite
if (age.count("ravi")) { /* present */ }
auto it = age.find("asha");          // one lookup, then use it->second
for (auto& [name, a] : age) { /* any order */ }
// sorted keys: set<int>, map<string,int>  (O(log n))`,
        java: `Set<Integer> seen = new HashSet<>();
seen.add(5);  boolean has = seen.contains(5);  seen.remove(5);
Map<String, Integer> age = new HashMap<>();
age.put("asha", 19);
int a = age.getOrDefault("ravi", 0);
age.merge("asha", 1, Integer::sum);           // add 1
for (Map.Entry<String, Integer> e : age.entrySet()) { /* any order */ }
// sorted keys: TreeSet, TreeMap  (O(log n))`,
        python: `seen = set()
seen.add(5);  has = 5 in seen;  seen.discard(5)
age = {}
age['asha'] = 19
a = age.get('ravi', 0)
from collections import Counter, defaultdict
cnt = Counter('banana')              # {'a': 3, 'n': 2, 'b': 1}
groups = defaultdict(list)           # missing key starts as []
# dict keeps insertion order; keys must be hashable (tuple yes, list no)`,
        js: `const seen = new Set();
seen.add(5);  const has = seen.has(5);  seen.delete(5);
const age = new Map();
age.set('asha', 19);
const a = age.get('ravi') ?? 0;
for (const [name, v] of age) { /* insertion order */ }
// Map keys compare by identity: [1,2] !== [1,2]; use the string '1,2' instead`,
        c: `/* C has no built-in hash set. Two common answers:
   1. Small values: a plain array is a perfect hash.   */
static char seen[1000001];           /* values 0..10^6 */
seen[x] = 1;  if (seen[x]) { /* present */ }
/* 2. Large values: sort and binary search (O(log n)),
      or the chained / probing table from the earlier lessons. */
int cmp(const void *a, const void *b) { int x = *(int*)a, y = *(int*)b; return (x > y) - (x < y); }
qsort(a, n, sizeof(int), cmp);
int *hit = bsearch(&x, a, n, sizeof(int), cmp);`,
      },
    },
    {
      t: 'md',
      md: `## A set can do more than spot repeats

Seats 4, 1, 3, 2 and 9 are booked. How long is the longest run of seats in a row? Sorting answers it, but a set can too:

- Start at 9: is 10 booked? No. Run of 1.
- Start at 4: seat 3 is booked, so 4 is in the **middle** of a run. Skip it.
- Start at 1: seat 0 is not booked, so a run starts here. 2, 3 and 4 are there: run of 4.

Counting only from true starts is what keeps it quick.`,
    },
    {
      t: 'viz',
      algo: 'hash-consecutive',
      caption: 'Longest run of consecutive numbers in O(n): start counting only where x − 1 is missing.',
    },
    {
      t: 'md',
      md: `## Which one do I pick?

- "Is it there?", "how many different?", "remove repeats" → **set**.
- "How many of each?", "where was it?", "what belongs to it?" → **map**.
- Also need them **in order**, or the next larger key → the sorted versions (\`map\`, \`TreeMap\`).
- Keys are small whole numbers, like marks 0 to 100 → a plain **array** is the simplest map of all.`,
    },
    { t: 'check', ids: ['hash-q-set-or-map', 'hash-q-ordered', 'hash-q-unhashable', 'hash-q-consec-cost', 'hash-q-js-keys'] },
    {
      t: 'deeper',
      title: 'Why the longest-run trick is O(n), and hash vs tree',
      blocks: [
        {
          t: 'md',
          md: `**Longest run.** The inner \`while\` only runs from a value x whose x − 1 is missing: the true start of a run. Each run is walked once, from its start, so across all starts the walks visit each distinct value at most once. Building the set is O(n) and the outer loop is O(n): total O(n) on average. Without the start check, a sorted run 1, 2, …, n would be walked from every element: O(n²).

| | Hash set / map | Tree set / map |
|---|---|---|
| find, insert, delete | O(1) average, O(n) worst | O(log n) worst |
| keys in sorted order | no | yes |
| smallest key ≥ x | no | yes (\`lower_bound\`, \`ceiling\`) |
| needs | a hash and equality | a comparison |

Choose the tree when you need order or guaranteed worst-case time; otherwise the hash.`,
        },
      ],
    },
  ],
}
