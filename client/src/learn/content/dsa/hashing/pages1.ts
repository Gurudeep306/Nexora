import type { Page } from '../../../types'

/* Hashing: how a hash table works inside, and sets and maps. */

export const whatIsHashing: Page = {
  id: 'what-is-hashing',
  title: 'What hashing is, and why it exists',
  summary: 'Work out where a thing must be from the thing itself, and you never have to search for it. That one idea is hashing.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `You go to a courier office to collect a parcel. Three hundred parcels are waiting. You say your phone number, and the clerk walks **straight to one shelf** and picks yours up. How did they not search all 300?`,
    },
    {
      t: 'why',
      problem: 'Parcels arrive all day and customers come all day. The clerk must **put away** a new parcel quickly, and **find** the right one among 300 while you wait.',
      first: 'Keep one heap and go through it until yours turns up. Or keep the parcels in a row, sorted by phone number.',
      hurts: 'The heap needs about 150 checks on average, and 300 for the last one. The sorted row needs only about 9, but every new parcel means shifting others to make room.',
      idea: 'Let the number itself name the place. Put up ten shelves and use one rule: **a parcel goes on the shelf that matches the last digit of its phone number.**',
    },
    {
      t: 'steps',
      title: 'Store and find one parcel by hand',
      items: [
        { title: 'Store 4127', md: 'The last digit is 7, so it goes on **shelf 7**.' },
        { title: 'Store 8091 and 3364', md: 'They end in 1 and 4, so they go on shelves 1 and 4. No other parcel has to move.' },
        { title: 'Find 4127', md: 'Use the **same rule** again: last digit 7, so walk to shelf 7. It is there, because the rule put it there.' },
        { title: 'Find 6057', md: 'Shelf 7 again, but it holds only 4127. So 6057 is not in the office, and no other shelf needs a look.' },
      ],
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

An array can jump to cell 7 in one step, but only if you already know the number 7. The rule supplies it. In a program each part of the office has a name:`,
    },
    {
      t: 'terms',
      items: [
        { term: 'Key', md: 'What you look a thing up by. Here, the phone number 4127.' },
        { term: 'Bucket', md: 'One shelf. In memory, one cell of an array.' },
        { term: 'Hash function', md: 'The rule that turns a key into a bucket number. Here it is "take the last digit", or key mod 10.' },
        { term: 'Hash table', md: 'The shelves and the rule together.' },
        { term: 'Collision', md: 'Two keys that land in the same bucket, such as 4127 and 6057.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'What does the clerk do again and again in the heap?', md: 'Picks up a parcel that is not yours. Each look rules out only one parcel.' },
        { ask: 'What do I know that I am not using?', md: 'Your number. It is on the parcel and in your mouth, but the heap ignores it until the parcel is in the hand.' },
        { ask: 'Could the number itself say where the parcel lies?', md: 'Yes, if the parcel was **put there because of its number**. So the decision is made when it is stored, not when it is searched.' },
        { ask: 'So what is the method?', md: 'One rule from number to shelf, used for putting away and for finding. That is **hashing**.' },
      ],
    },
    {
      t: 'idea',
      md: '**Do not search for a thing: calculate where it must be.** Store with a rule, and find with the same rule.',
      points: ['A hash function turns a key into a bucket number', 'Storing and finding both follow that number', 'You only ever look inside one bucket'],
    },
    {
      t: 'md',
      md: `## What you give up

- **Sharing.** Two keys can want the same bucket, so a table needs a plan for collisions.
- **Order.** Shelves follow the last digit, so "who has the next higher number?" is no longer easy.
- **Space.** With too few shelves, each one turns back into a heap.

If you need things in order, a sorted array or a tree is the better tool.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Logging in', md: 'The site finds your row among all usernames by hashing the name you typed.' },
        { place: 'Your browser', md: 'It checks whether a picture is already saved by looking up the picture\'s address.' },
        { place: 'Every language', md: 'Python\'s `dict`, JavaScript\'s `Map` and Java\'s `HashMap` are hash tables.' },
        { place: 'Matching lists', md: 'Which orders belong to which customer? Hash one list, then look up each item of the other.' },
      ],
    },
    {
      t: 'md',
      md: `## The road through this chapter

1. **Inside the table:** the rule, two plans for collisions, and growing when it fills up.
2. **Using it:** sets and maps, counting, finding partners, grouping.
3. **When it fails:** keys that all choose the same bucket.

The sign to watch for in a problem: you keep asking **"have I seen this?"** or **"what goes with this?"**`,
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A cloakroom',
          ask: '100 hooks. The rule is "last two digits of the ticket". Ticket 5837 is handed in. Which hook, and how many hooks must be checked later?',
          work: ['The last two digits of 5837 are 37.', 'The coat hangs on hook 37 because of this rule.', 'When the ticket comes back, the same rule gives 37 again.'],
          answer: 'Hook 37, and only one hook is checked',
        },
        {
          title: 'A bad rule',
          ask: 'A school sorts 600 pupils onto shelves by the **first letter of the school\'s name** on their card. How long is the longest shelf?',
          work: ['Every card names the same school, so every card gives the same letter.', 'All 600 land on one shelf.', 'A rule must give different things different places.'],
          answer: '600: the shelves did not help at all',
        },
      ],
    },
    { t: 'check', ids: ['hash-q-why-same-rule', 'hash-q-heap-vs-shelf', 'hash-q-hash-order-lost', 'hash-q-office-match'] },
  ],
}

export const hashFunctions: Page = {
  id: 'hash-functions',
  title: 'Hash functions',
  summary: 'Turn any key into a bucket number, so a lookup jumps straight to one small place instead of scanning everything.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `A college has 50,000 roll numbers. Is roll number **20417** enrolled? Scanning the list takes 50,000 checks. A sorted list and binary search take about 16. A **hash table** answers in about **one** step. This lesson shows the trick.`,
    },
    {
      t: 'why',
      problem: 'Keys are not small tidy numbers. A roll number can have ten digits, and a key can be a name such as "asha". An array can only be opened by a small index: 0, 1, 2, …',
      first: 'Give every possible key its own cell. Then roll number 20417 lives in cell 20417, and one look finds it.',
      hurts: 'Ten-digit roll numbers would need **ten billion cells** to store 50,000 students. Almost all of them would stay empty, and a name has no cell at all.',
      idea: 'Use a small array, and a rule that **squeezes any key into its range**. Division gives one for free: the remainder is always smaller than the number you divide by.',
    },
    {
      t: 'terms',
      items: [
        { term: 'k mod m', md: 'The remainder when k is divided by m. 23 = 3 × 7 + 2, so 23 mod 7 = 2. In code: `k % m`.' },
        { term: 'm', md: 'The number of buckets. They are numbered 0 to m − 1, exactly the possible remainders.' },
        { term: 'Character code', md: 'The number a computer stores for a letter: a = 97, b = 98, c = 99.' },
      ],
    },
    { t: 'viz', algo: 'hash-servers', caption: 'A web shop with four servers. Watch how a returning visitor is found although nobody wrote anything down.' },
    {
      t: 'think',
      items: [
        { ask: 'What opens a cell in one step?', md: 'An array does, but only if I know the **index**. So the real problem is: how do I get an index from a key?' },
        { ask: 'Can the key itself be the index?', md: 'Then 20417 needs a cell 20417, and ten-digit keys need ten billion cells. Too many cells, nearly all empty.' },
        { ask: 'How do I make a big number small, always the same way?', md: 'The **remainder** does it. Whatever the key is, key mod m lies between 0 and m − 1.' },
        { ask: 'So what is the method?', md: 'Turn the key into a number, take the remainder, open that cell. The rule is a **hash function**. Two keys may still get the same cell, and the next two lessons plan for that.' },
      ],
    },
    {
      t: 'steps',
      title: 'Place three keys in 7 buckets',
      items: [
        { title: 'Key 12', md: '12 = 1 × 7 + **5**, so 12 goes to bucket 5.' },
        { title: 'Key 7', md: '7 = 1 × 7 + **0**, so 7 goes to bucket 0.' },
        { title: 'Key 19', md: '19 = 2 × 7 + **5**. That is bucket 5 again, where 12 already is: a collision.' },
        { title: 'Is 26 stored?', md: '26 = 3 × 7 + **5**. Look only in bucket 5. It holds 12 and 19, so the answer is no.' },
      ],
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
      t: 'steps',
      title: 'One more: a key that is a word, "cab", in 7 buckets',
      items: [
        { title: 'Letters as numbers', md: 'a = 1, b = 2, c = 3. So "cab" is 3, 1, 2.' },
        { title: 'Do not just add', md: '3 + 1 + 2 = 6, and "abc" and "bac" give 6 too. All words with the same letters would collide.' },
        { title: 'Use the position', md: 'Multiply by 31 before adding each letter: 3, then 3 × 31 + 1 = 94, then 94 × 31 + 2 = **2916**.' },
        { title: 'Into the range', md: '2916 = 416 × 7 + **4**, so "cab" goes to bucket 4. "abc" gives 1026, and that is bucket **4** as well: a collision by chance, not by rule.' },
      ],
    },
    {
      t: 'md',
      md: `## What about words?

Each letter is stored as a number, so a word can become one number first.

- **Just add the letters?** Then "cab" and "abc" get the same total, and so does every rearrangement. They would all collide.
- **Multiply before each add.** Take the total so far, multiply it by 31, then add the next letter. Now the position of a letter matters, and the two words differ.

The remainder then picks the bucket, as before.`,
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
      t: 'world',
      items: [
        { place: 'Sharing work', md: 'A site with 8 servers can send user k to server hash(k) mod 8, so the same user always reaches the same machine.' },
        { place: 'Checking a download', md: 'The page shows the file\'s hash. Hash your copy: if one byte is damaged, the numbers differ.' },
        { place: 'Passwords', md: 'Sites store a hash, never the password. That needs a special slow hash that nobody can run backwards, not the quick one used here.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Lockers',
          ask: '12 lockers, key 100, rule key mod 12. Which locker?',
          work: ['12 × 8 = 96.', '100 − 96 = 4.'],
          answer: 'Locker 4',
        },
        {
          title: 'A negative key',
          ask: 'A table has 7 buckets. In C++ or Java, −3 % 7 gives −3. Which bucket should −3 use?',
          work: ['−3 is not a valid index.', 'Add the size once: −3 + 7 = 4.', 'In code: ((k % m) + m) % m.'],
          answer: 'Bucket 4',
        },
        {
          title: 'Choosing the size',
          ask: 'All keys are even: 2, 4, 6, 8, … Is 8 or 7 the better number of buckets?',
          work: ['With 8, an even key leaves an even remainder: only buckets 0, 2, 4, 6 are used.', 'With 7, the keys 2, 4, 6, 8, 10, 12, 14 give 2, 4, 6, 1, 3, 5, 0.', 'Every bucket is used.'],
          answer: '7: a prime shares no pattern with the keys',
        },
      ],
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
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Two keys landed in the same bucket. The simplest fix: let a bucket hold **a list** of keys. Java's \`HashMap\` and C++'s \`unordered_map\` both work this way.`,
    },
    {
      t: 'why',
      problem: 'A table has 7 buckets and 8 keys arrive. At least one bucket must take two keys, because there is no eighth bucket. **Collisions are normal**, so nothing may be lost when one happens.',
      first: 'Let the newest key replace the old one, or refuse it.',
      hurts: 'Both lose data. Store 15 and then 8 in 7 buckets: both belong to bucket 1. If 8 replaces 15, a student who is enrolled is suddenly "not found".',
      idea: 'Treat a bucket as a **small box, not a single seat**. A post office does this with one pigeonhole per street: letters for the same street share it, and you flip through only that hole.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Chain', md: 'The list of keys kept in one bucket.' },
        { term: 'Walk the chain', md: 'Compare your key with each key in that list, one by one.' },
        { term: 'Append', md: 'Add at the end of the list.' },
      ],
    },
    { t: 'viz', algo: 'hash-register', caption: 'A paper register. One place per page loses a name; a list per page does not.' },
    {
      t: 'think',
      items: [
        { ask: 'Two keys want one bucket. Can I avoid it?', md: 'No. With more keys than buckets, some bucket must get two.' },
        { ask: 'So what must a bucket be able to do?', md: 'Hold **several** keys, and I do not know in advance how many.' },
        { ask: 'Which structure grows one item at a time?', md: 'A linked list. Put one on every bucket.' },
        { ask: 'So what is the method?', md: 'Go to the bucket, then walk its list. That is **separate chaining**. It costs the length of one list, so there must be enough buckets to keep the lists short.' },
      ],
    },
    {
      t: 'steps',
      title: 'Work through bucket 3 by hand (m = 7)',
      items: [
        { title: 'Insert 10', md: '10 mod 7 = 3. Bucket 3 is empty, so its chain becomes **10**.' },
        { title: 'Insert 3, then 24', md: 'Both give 3 as well. The chain grows to **10 → 3 → 24**.' },
        { title: 'Find 3', md: 'The hash gives bucket 3. Compare with 10, then with 3: found after 2 comparisons.' },
        { title: 'Find 17', md: 'Also bucket 3. None of the three is 17, and the chain ends, so it is not stored.' },
      ],
    },
    {
      t: 'md',
      md: `Notice why you must compare the **real keys**: sharing a bucket does not make two keys equal.`,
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
      t: 'steps',
      title: 'One more: take a key out of the chain 10 → 3 → 24',
      items: [
        { title: 'Go to the bucket', md: 'To remove 3, work out 3 mod 7 = 3 and open bucket 3.' },
        { title: 'Walk with a finger behind', md: '10 is not 3. Remember 10 and step on. The next key is 3.' },
        { title: 'Close the gap', md: 'Let 10 point to 24. The chain is now **10 → 24**.' },
        { title: 'What did it cost?', md: 'Two looks. The other six buckets and their keys were not touched.' },
      ],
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

It depends only on how long the chains get.

- 1,000 keys in 1,000 buckets: about **1** key per chain.
- 1,000 keys in 10 buckets: about **100** per chain, a slow search again.

So chaining is fast while there are about as many buckets as keys. The load factor lesson shows how a table keeps it that way.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Java and C++', md: '`HashMap` and `unordered_map` keep one chain per bucket. Java turns a very long chain into a small tree.' },
        { place: 'The Linux kernel', md: 'It remembers recently used file names in a hash table with chains, so opening a file again is quick.' },
        { place: 'A paper register', md: 'Names filed under A, B, C …: open the letter, then read down that page only.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How full?',
          ask: '1,000 buckets hold 3,000 keys, spread evenly. How many keys does a search for a missing key compare with?',
          work: ['Each chain holds 3,000 ÷ 1,000 = 3 keys on average.', 'A missing key is compared with the whole chain.'],
          answer: 'About 3',
        },
        {
          title: 'The last one in the chain',
          ask: 'Bucket 2 of a table with m = 5 got the keys 7, 12, 22, 2 in this order, each added at the end. How many comparisons find 22?',
          work: ['The chain is 7 → 12 → 22 → 2.', 'Compare with 7, with 12, with 22.'],
          answer: '3 comparisons',
        },
      ],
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
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `Chains cost a pointer per key and scatter keys around memory. **Open addressing** keeps every key inside one array: if your slot is taken, try the next one. Python's \`dict\` and Rust's \`HashMap\` work this way.`,
    },
    {
      t: 'why',
      problem: 'Every key in a chain needs its own little block of memory and an arrow to the next one. Following arrows makes the processor jump around memory, and each jump can be slow.',
      first: 'Allow no chains: one cell, one key. If the cell is taken, refuse the key.',
      hurts: 'Collisions are certain long before the table is full. A table that refuses a key when half its cells are empty is useless.',
      idea: 'Do what people do in a cinema. Seat 10 is taken? Take **the next free seat**. Anyone looking for you starts at 10 and walks the same way.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Slot', md: 'One cell of the array. It holds one key or nothing.' },
        { term: 'Probe', md: 'One look at one slot.' },
        { term: 'Tombstone', md: 'A mark that says "someone sat here and left". It is not the same as empty.' },
        { term: 'Cluster', md: 'A run of full slots side by side. The longer it is, the longer the walks.' },
      ],
    },
    { t: 'viz', algo: 'hash-cinema', caption: 'Four guests and one row of seats. Watch what goes wrong when someone leaves.' },
    {
      t: 'think',
      items: [
        { ask: 'What is slow about chains?', md: 'Every key lives somewhere else in memory, and I jump there by an arrow.' },
        { ask: 'Can all keys live inside the one array?', md: 'Yes, if a key whose cell is taken may sit in **another** cell.' },
        { ask: 'How will I find it again?', md: 'Only if the other cell is not chosen freely. It must follow from a **fixed path**: next cell, next cell, and so on.' },
        { ask: 'So what is the method?', md: 'Walk the path until you meet the key or an empty cell. That is **open addressing**. A deleted key must leave a mark, or the walk would stop too early.' },
      ],
    },
    {
      t: 'steps',
      title: 'Seat three keys in 11 slots',
      items: [
        { title: '10 arrives', md: '10 mod 11 = 10. Slot 10 is free, so it sits there.' },
        { title: '21 arrives', md: '21 mod 11 = 10. Taken. The next slot after 10 goes round to **0**: free, so it sits there.' },
        { title: '32 arrives', md: '32 mod 11 = 10. Slot 10 is taken, 0 is taken, **1** is free.' },
        { title: 'Look for 32', md: 'Walk the same path: 10, 0, 1. Found.' },
        { title: 'Look for 43', md: 'Also starts at 10. Then 0, 1, and slot 2 is **empty**. Had 43 come, it would be sitting there. So it is not here.' },
      ],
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
      t: 'steps',
      title: 'One more: how long is the walk when the table fills up?',
      items: [
        { title: 'Half full', md: 'Every second slot is free on average, so a new key looks at about **2** slots.' },
        { title: 'Nine tenths full', md: 'Only one slot in ten is free. If each look hits a random slot, a new key needs about **10** looks.' },
        { title: 'Ninety-nine percent full', md: 'About **100** looks. The keys are the same; only the free space is gone.' },
        { title: 'What to do?', md: 'Keep a good part of the table free. That is why these tables grow long before they are full.' },
      ],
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
| keys live | in lists beside the table | in the array itself |
| nearly full | slows down gently | slows down sharply |
| deleting | simple | needs tombstones |
| reading memory | a jump per key | neighbours, cheap to read |`,
    },
    {
      t: 'world',
      items: [
        { place: 'Python\'s dict', md: 'One array, and a fixed path of slots to try when the first is taken.' },
        { place: 'Rust\'s HashMap', md: 'Checks a group of 16 neighbouring slots at once with one processor instruction.' },
        { place: 'A car park', md: 'Your usual bay is taken, so you drive on to the next free one, and later search from your usual bay.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Where does it land?',
          ask: 'm = 8, linear probing. Slots 3, 4 and 5 are taken. Key 11 arrives. Which slot?',
          work: ['11 mod 8 = 3. Taken.', 'Slot 4: taken. Slot 5: taken.', 'Slot 6 is free.'],
          answer: 'Slot 6, at the fourth look',
        },
        {
          title: 'A search that must not stop',
          ask: 'm = 8. Keys 3, 11 and 19 were inserted, then 11 was deleted and marked. Where is 19 found?',
          work: ['3 went to slot 3, 11 to slot 4, 19 to slot 5.', 'Look for 19: slot 3 holds 3.', 'Slot 4 has the mark "deleted", so walk on.', 'Slot 5 holds 19.'],
          answer: 'Slot 5, thanks to the mark',
        },
      ],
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
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `A table with 8 buckets is fast for 8 keys. With 8,000 keys every chain holds about 1,000. The table must **grow** as keys arrive. But growing means moving every key. How can that still be O(1)?`,
    },
    {
      t: 'why',
      problem: 'A school has 8 classrooms and the rule "student number mod 8". With 8 students each room holds one. With 8,000 it holds a thousand, and knowing the room hardly helps.',
      first: 'Add one more classroom whenever it feels crowded.',
      hurts: 'The rule becomes mod 9, so nearly **everyone must move**. Adding rooms one at a time means moving everybody again and again.',
      idea: 'Move everybody, but **rarely**: when it gets crowded, double the rooms. After a big move there is so much space that the next one is far away.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Load factor', md: 'Keys ÷ buckets, written n/m. It is the average number of keys in a bucket.' },
        { term: 'Rehash', md: 'Make a bigger table and place every key again, because each bucket number depends on m.' },
        { term: 'Amortised', md: 'The average over many operations, when a rare one is expensive and the rest are cheap.' },
      ],
    },
    { t: 'viz', algo: 'hash-crowd', caption: 'Two parcel offices over four days. Compare the "fixed" column with the "double" column.' },
    {
      t: 'think',
      items: [
        { ask: 'What makes a table slow?', md: 'Not many keys, but many keys **per bucket**. So watch n ÷ m, not n.' },
        { ask: 'Can I choose m large enough at the start?', md: 'Only if I know how many keys will come. Usually I do not.' },
        { ask: 'So the table must grow. By how much?', md: 'One bucket at a time means moving all keys at every insert: 1 + 2 + 3 + … moves, about n²/2.' },
        { ask: 'What if it doubles?', md: 'Then the moves are 1 + 2 + 4 + 8 + …, and that sum is less than **2n**. So: double when it gets crowded, and insert every key again. That is **rehashing**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Count the moves for 8 keys, starting with 1 bucket',
      items: [
        { title: 'Keys 1 to 2', md: 'The table is full after 1 key. Double to 2 buckets and move **1** key.' },
        { title: 'Keys 3 to 4', md: 'Full after 2 keys. Double to 4 and move **2** keys.' },
        { title: 'Keys 5 to 8', md: 'Full after 4 keys. Double to 8 and move **4** keys.' },
        { title: 'Add it up', md: '8 inserts plus 1 + 2 + 4 = 7 moves: 15 writes in all, fewer than **2 per key**.' },
      ],
    },
    {
      t: 'md',
      md: `The moves add up to less than the number of keys, however many there are. In the animation the table grows a little earlier, at three quarters full.`,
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
      t: 'steps',
      title: 'One more: will a table with 16 buckets grow? (limit 0.75)',
      items: [
        { title: 'The limit in keys', md: '16 × 0.75 = **12** keys are allowed.' },
        { title: 'Key 12 arrives', md: '12 ÷ 16 = 0.75. The limit is reached but not passed. Nothing happens.' },
        { title: 'Key 13 arrives', md: '13 ÷ 16 is about 0.81. Too much, so double to **32** buckets and insert every key again.' },
        { title: 'Afterwards', md: '13 ÷ 32 is about 0.41. The next growth comes only after 24 keys.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Loading a big file', md: 'If you know 2 lakh rows are coming, reserve the space first and skip every move on the way.' },
        { place: 'Redis', md: 'It must answer quickly every time, so it moves a few keys with each command instead of all at once.' },
        { place: 'Growing arrays', md: 'C++\'s `vector` and Java\'s `ArrayList` also grow by a factor and copy, for the same reason.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Will it grow?',
          ask: '64 buckets, limit 0.75, and 48 keys are stored. Does the next key make it grow?',
          work: ['The limit is 64 × 0.75 = 48 keys.', 'The next key is number 49.', '49 is more than 48.'],
          answer: 'Yes, to 128 buckets',
        },
        {
          title: 'Reserve first',
          ask: '1,000 keys are coming and the limit is 0.75. The sizes are powers of two. Which size avoids every move?',
          work: ['1,000 ÷ 0.75 is about 1,334 buckets.', '1,024 is too small.', 'The next power of two is 2,048.'],
          answer: '2,048 buckets',
        },
      ],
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
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `You will rarely build a hash table yourself. Every language ships two: a **set** (is x present?) and a **map** (what value goes with key x?). Knowing them cold turns many O(n²) solutions into O(n).`,
    },
    {
      t: 'why',
      problem: 'A school gate must stop anyone who scans the same card twice. 1,000 students pass in the morning.',
      first: 'Keep a list of cards. For each new card, read back through the whole list.',
      hurts: 'The last student needs 999 comparisons. All together that is about **5,00,000**, and for 1,00,000 people it would be about 5 billion.',
      idea: 'You never needed the list, only one answer: **seen it, or not?** A hash table gives that in one step, so ask it once per card.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Set', md: 'A hash table that stores only keys. It answers "is it there?"' },
        { term: 'Map', md: 'A hash table that stores a note, called the **value**, beside each key. It answers "what goes with it?"' },
        { term: 'Hashable', md: 'Usable as a key. A key must not change while it is stored, or its bucket would be wrong.' },
      ],
    },
    { t: 'viz', algo: 'hash-crawler', caption: 'Four web pages that link to each other. The set of visited pages is what makes the crawler stop.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I keep repeating?', md: 'For every new card I read the whole list of old cards.' },
        { ask: 'What do I want to know from that list?', md: 'Only yes or no: is this card in it? Never the order, never the position.' },
        { ask: 'Which structure answers only that, but at once?', md: 'A hash table with keys alone. That is a **set**.' },
        { ask: 'So what is the method?', md: 'Ask first: do I need "whether" or "what"? For "whether" use a **set**. For a fact about each key, store the fact beside it: that is a **map**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Find the first repeat in 6 2 8 5 2 6',
      items: [
        { title: 'Start', md: 'The set is empty.' },
        { title: '6', md: 'Is 6 in the set? No. Add it. The set is {6}.' },
        { title: '2, 8, 5', md: 'Each is new, so each is added. That is one question per value.' },
        { title: '2 again', md: 'Is 2 in the set? **Yes.** It is the first repeat, after 5 questions and no looking back.' },
      ],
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
      t: 'steps',
      title: 'One more, with a map: at which positions does 7 repeat in 7 3 5 7 1 7?',
      items: [
        { title: 'Position 0', md: '7 is not in the map. Store **7 → 0**.' },
        { title: 'Positions 1 and 2', md: '3 and 5 are new: store 3 → 1 and 5 → 2.' },
        { title: 'Position 3', md: '7 is in the map, last seen at 0. The distance is 3 − 0 = **3**. Now store 7 → 3.' },
        { title: 'Position 5', md: '7 was last seen at 3. The distance is **2**. A set could only say "seen before"; the map also says **where**.' },
      ],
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

Seats 4, 1, 3, 2 and 9 are booked. What is the longest run of seats in a row?

- **9:** seat 10 is free. A run of 1.
- **4:** seat 3 is booked, so 4 is in the middle of a run. Skip it.
- **1:** seat 0 is not booked, so a run **starts** here: 1, 2, 3, 4. A run of 4.

Counting only from true starts keeps it quick, and the order never had to be sorted.`,
    },
    {
      t: 'viz',
      algo: 'hash-consecutive',
      caption: 'Longest run of consecutive numbers in O(n): start counting only where x − 1 is missing.',
    },
    {
      t: 'md',
      md: `## Which one do I pick?

- "Is it there?", "how many different ones?" → a **set**.
- "How many of each?", "where was it?" → a **map**.
- You also need them **in order** → the sorted versions (\`map\`, \`TreeMap\`).
- Keys are small whole numbers, like marks 0 to 100 → a plain **array** is the simplest map of all.`,
    },
    {
      t: 'world',
      items: [
        { place: 'A web crawler', md: 'Keeps a set of addresses it has visited, so it does not go round in circles.' },
        { place: 'A phone\'s contacts', md: 'A map from a number to a name shows who is calling.' },
        { place: 'A compiler', md: 'A map from each variable\'s name to its type and place, called the symbol table.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Common friends',
          ask: 'Asha knows {Ravi, Mina, Kabir}. Bina knows {Mina, Tara, Ravi}. Whom do both know?',
          work: ['Put Asha\'s friends in a set.', 'Mina is in it, Tara is not, Ravi is in it.', 'Three questions, not nine comparisons.'],
          answer: 'Mina and Ravi',
        },
        {
          title: 'Set or map?',
          ask: 'You must report the **row number** where each roll number first appeared. Which one do you need?',
          work: ['"Has it appeared?" would be a set.', 'Here every roll number needs a fact: its row.', 'Store it only if the roll number is not there yet.'],
          answer: 'A map from roll number to row',
        },
        {
          title: 'Pages in a book',
          ask: 'Which numbers from 1 to 6 are missing in 4 1 6 2 4?',
          work: ['The set is {4, 1, 6, 2}.', 'Ask for 1, 2, 3, 4, 5, 6 in turn.', '3 and 5 are not in the set.'],
          answer: '3 and 5',
        },
      ],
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
