import type { Page } from '../../../types'

/* ═══════════════════════════════ 1. Thinking in APIs ═══════════════════════════════ */

export const thinkingInApis: Page = {
  id: 'thinking-in-apis',
  title: 'Thinking in APIs',
  summary: 'A design problem is a class with a few methods. Decide what each call promises, pick the state that makes every call cheap, and check before you change anything.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        "Design a bank", "design browser history", "design a parking lot": these are classes, not algorithms. The interviewer gives you method names. Your job is to choose the **state** behind them so that every call is correct and fast.
      `,
    },
    {
      t: 'why',
      problem: 'A bank’s computer gets thousands of requests in any order: put in, take out, send to a friend. It must remember every balance between them.',
      first: 'Save every request in a long list. To answer "how much is there?", add up the whole list again.',
      hurts: 'After a million requests each answer needs a million steps. The information is all there, but in the wrong form.',
      idea: 'Ask what each request needs to know, and **keep exactly that ready**: here, one balance per account.',
    },
    {
      t: 'terms',
      items: [
        { term: 'API', md: 'The list of requests a class accepts, with what each one gives back.' },
        { term: 'State', md: 'What the object remembers between two requests.' },
        { term: 'Method', md: 'The code that answers one kind of request.' },
        { term: 'Refuse', md: 'Return "no" and change nothing.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-scene-balance',
      caption: 'The same two questions, once from the book and once from the balance. Compare what is read.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What will people ask me?', md: 'List the calls first. For a bank: put in, take out, send. And "how much is there?" hides in all of them.' },
        { ask: 'What does each call need to know?', md: 'Only the balance of the accounts it names. Not the history.' },
        { ask: 'What if that is always ready?', md: 'Then every question is one look. In return, each payment must update it. That is one more write.' },
        { ask: 'When must a call refuse?', md: 'An unknown account, too little money. Check everything before writing, so nothing stays half done.' },
        { ask: 'So what is the method?', md: 'Calls first, then **the smallest state that answers them**, then the structure whose fast moves fit. The code comes last.' },
      ],
    },
    {
      t: 'steps',
      title: 'Design a small bank, the way you would say it aloud',
      items: [
        { title: 'List the calls', md: 'deposit(account, money), withdraw(account, money), transfer(from, to, money).' },
        { title: 'What must be remembered?', md: 'One balance per account. An array of balances is enough.' },
        { title: 'When must a call refuse?', md: 'The account does not exist, or there is too little money.' },
        { title: 'Order inside a call', md: 'Check everything first, then write. If a transfer takes the money out and then finds that the target account is missing, the money is gone.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-bank',
      caption: 'Every call checks all of its rules first. Only when they all pass does it write. A refused call leaves no trace.',
    },
    {
      t: 'idea',
      md: '**Design = state + one rule per method.** Write down what each call returns and when it refuses. Then pick the smallest state that answers every call in O(1) or O(log n).',
      points: ['List the calls and their limits first', 'Check every rule, then write', 'Count the cost of each call separately'],
    },
    {
      t: 'code',
      title: 'A class in each language',
      code: {
        cpp: `class Bank {
    vector<long long> bal;                       // bal[1..n]
    bool ok(int a) { return 1 <= a && a < (int)bal.size(); }
public:
    Bank(vector<long long> b) : bal(b) { bal.insert(bal.begin(), 0); }
    bool withdraw(int a, long long x) {
        if (!ok(a) || bal[a] < x) return false;  // check first
        bal[a] -= x; return true;                // then write
    }
};`,
        java: `class Bank {
    long[] bal;                                  // bal[1..n]
    Bank(long[] b) { bal = new long[b.length + 1]; System.arraycopy(b, 0, bal, 1, b.length); }
    boolean ok(int a) { return 1 <= a && a < bal.length; }
    boolean withdraw(int a, long x) {
        if (!ok(a) || bal[a] < x) return false;  // check first
        bal[a] -= x; return true;                // then write
    }
}`,
        python: `class Bank:
    def __init__(self, balance):
        self.bal = [0] + balance                 # bal[1..n]
    def ok(self, a):
        return 1 <= a < len(self.bal)
    def withdraw(self, a, x):
        if not self.ok(a) or self.bal[a] < x:    # check first
            return False
        self.bal[a] -= x                         # then write
        return True`,
        js: `class Bank {
  constructor(balance) { this.bal = [0, ...balance]; }   // bal[1..n]
  ok(a) { return a >= 1 && a < this.bal.length; }
  withdraw(a, x) {
    if (!this.ok(a) || this.bal[a] < x) return false;    // check first
    this.bal[a] -= x; return true;                       // then write
  }
}`,
        c: `/* C has no classes: a struct holds the state, functions take it */
typedef struct { long long *bal; int n; } Bank;
int ok(Bank *b, int a) { return 1 <= a && a <= b->n; }
int withdraw(Bank *b, int a, long long x) {
    if (!ok(b, a) || b->bal[a] < x) return 0;    /* check first */
    b->bal[a] -= x; return 1;                    /* then write */
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## The state decides the cost

        Browser history with two stacks makes \`back k\` pop k times. One array and a cursor make it a single subtraction. Same calls, cheaper state.
      `,
    },
    {
      t: 'viz',
      algo: 'des-browser',
      ask: [{ at: 'visit', nth: 5, q: 'des-q-ask-forward' }],
      caption: 'last marks the end of the reachable history. A visit sets last = cur, so old forward pages are cut off without deleting anything.',
    },
    {
      t: 'md',
      md: `
        ## A pointer that only moves forward

        Values arrive in any order but must leave in id order. Store each in its own slot and let one pointer release every filled slot in front of it.
      `,
    },
    {
      t: 'viz',
      algo: 'des-ordered-stream',
      caption: 'The pointer moves at most n times in total, so n arrivals cost O(n) together, even if one arrival releases many values.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A parking lot',
          ask: 'Calls: park(size), leave(size). There are 3 kinds of places. What must be stored?',
          work: ['park asks: is one of this size free?', 'leave gives one back.', 'Which place it is, nobody asks.'],
          answer: 'three counters',
        },
        {
          title: 'Average so far',
          ask: 'Calls: add(x) and average(). A million values come in. What do you store?',
          work: ['The average is sum / count.', 'Neither needs the single values.'],
          answer: 'two numbers: the sum and the count',
        },
        {
          title: 'Back in the browser',
          ask: 'Pages A B C, you stand on C. back(2), then visit D. What can forward() reach?',
          work: ['back(2) puts you on A.', 'Visiting D cuts everything after A: A D.'],
          answer: 'nothing',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Your browser', md: 'Visit, back and forward are three calls on one piece of state: the history.' },
        { place: 'Payments', md: 'A transfer checks everything first and then writes, so money is never half moved.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The question that opens every design',
      md: '"Which call happens most often?" Make that one fast first. A structure that is perfect for a rare call and slow for the common one is the wrong structure.',
    },
    {
      t: 'md',
      md: `**The road through this chapter.** You already know the parts: arrays, maps, lists, stacks, queues, heaps. Here you learn to **combine two of them**, so that each covers what the other cannot do. That is the whole art of design questions.`,
    },
    {
      t: 'check',
      ids: ['des-q-ask-forward', 'des-q-api-order', 'des-q-api-atomic', 'des-q-api-browser-cost', 'des-q-api-stream', 'des-q-api-parking', 'des-q-api-questions'],
    },
    {
      t: 'deeper',
      title: 'How to run a design round',
      blocks: [
        {
          t: 'md',
          md: `
            **1. Pin down the calls.** Write each method's signature, its return value and its refusals. Ask about limits: how many calls, how many keys, which call is most frequent.

            **2. Choose the state.** Start from the calls: "get by key" wants a hash map, "oldest first" wants a queue or a list, "largest" wants a heap or a sorted structure.

            **3. Say each call's cost.** Different calls may have different costs, and that is fine if it matches how often they are made.

            **4. Name the edge cases.** Empty, full, missing key, a repeat of the same key, an operation on yourself (a transfer to the same account).
          `,
        },
        {
          t: 'md',
          md: `
            **Atomic changes.** "All or nothing" is the same idea as a database transaction. In one thread, checking first is enough. With many threads, check-then-write is a race: two withdrawals can both see enough money. Real systems lock the account or use compare-and-set.

            **Amortised cost.** The ordered stream's pointer, a queue's head, a hit counter's front: each element is passed once in total. Say this argument out loud in interviews.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 2. LRU cache ═══════════════════════════════ */

export const lruCache: Page = {
  id: 'lru-cache',
  title: 'LRU cache',
  summary: 'The most asked design question: a hash map for lookup plus a doubly linked list for recency. Every get and put is O(1).',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        A cache holds a few items close by. When it is full, which item goes? **Least recently used** throws out the one untouched for longest. Browsers, databases and CPUs all use it, and interviewers love it.
      `,
    },
    {
      t: 'why',
      problem: 'Your desk holds 3 books, the library a million. A walk to the library takes ten minutes. The desk is full and you need a new book. Which one goes back?',
      first: 'Write the time of last use on each book. When you need room, read all the times and return the oldest.',
      hurts: 'For 3 books that is fine. A cache with a million items would look at a million times for **every** new item.',
      idea: 'Keep the books **in order of last use**, so that the oldest is always at the front. Then nobody has to search.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Cache', md: 'A small fast place for things you may need again soon.' },
        { term: 'Hit and miss', md: 'The item is there, or it must be fetched from the slow place.' },
        { term: 'Evict', md: 'Throw an item out to make room.' },
        { term: 'LRU', md: 'Least recently used: the item untouched for the longest time.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-story-shelf',
      caption: 'The same requests, with a shelf of 3 in front of a slow store. Watch how many slow trips the shelf saves, and which item it gives up.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What must be fast?', md: 'Two things: find a book by name, and know which one was used longest ago.' },
        { ask: 'Which structure finds by name?', md: 'A hash map, in one step. But it knows no order.' },
        { ask: 'Which structure keeps an order?', md: 'A list, oldest in front. Using a book moves it to the back, and it may come from the middle.' },
        { ask: 'Who can leave the middle without moving others?', md: 'A node of a doubly linked list. But I must hold it, and searching for it would cost O(n).' },
        { ask: 'Can each fix the weakness of the other?', md: 'Yes: the map does not store the book but **the node** in the list. **Hash map + doubly linked list**: an **LRU cache**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Now find the structure',
      items: [
        { title: 'get(key) must be O(1)', md: 'A hash map finds a key at once. But a map has no idea which key is oldest.' },
        { title: 'Keep an order of use', md: 'A list does that: oldest at the front, newest at the back.' },
        { title: 'A used item moves to the back', md: 'It may be in the middle. In an array, everyone after it shifts: O(n).' },
        { title: 'A doubly linked list', md: 'Unhooking a node you hold is O(1). And the map can hold that node for you. Each covers the other’s weakness.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-lru',
      ask: [{ at: 'put', nth: 4, q: 'des-q-ask-evict' }],
      caption: 'The map jumps to a key’s node; the list keeps nodes in order of use. A used node is cut out and moved to the back; the front is evicted.',
    },
    {
      t: 'idea',
      md: '**Hash map: key → list node. Doubly linked list: nodes in order of last use.** Both get and put are a lookup plus a few pointer changes.',
      points: ['Use = move the node to the back', 'Evict = remove the front node and its key', 'Doubly linked: unlinking needs the previous node'],
    },
    {
      t: 'code',
      title: 'LRU cache',
      code: {
        cpp: `class LRUCache {
    int cap;
    list<pair<int,int>> order;                         // front = least recent
    unordered_map<int, list<pair<int,int>>::iterator> where;
public:
    LRUCache(int c) : cap(c) {}
    int get(int k) {
        auto it = where.find(k);
        if (it == where.end()) return -1;
        order.splice(order.end(), order, it->second);  // move to the back
        return it->second->second;
    }
    void put(int k, int v) {
        auto it = where.find(k);
        if (it != where.end()) { it->second->second = v; order.splice(order.end(), order, it->second); return; }
        order.push_back({k, v}); where[k] = prev(order.end());
        if ((int)order.size() > cap) { where.erase(order.front().first); order.pop_front(); }
    }
};`,
        java: `class LRUCache {
    class Node { int k, v; Node prev, next; }
    final int cap; final Node head = new Node();       // sentinel: head.next = least recent
    final HashMap<Integer, Node> where = new HashMap<>();
    LRUCache(int cap) { this.cap = cap; head.prev = head.next = head; }
    void unlink(Node x) { x.prev.next = x.next; x.next.prev = x.prev; }
    void pushBack(Node x) { x.prev = head.prev; x.next = head; head.prev.next = x; head.prev = x; }
    int get(int k) {
        Node x = where.get(k);
        if (x == null) return -1;
        unlink(x); pushBack(x); return x.v;
    }
    void put(int k, int v) {
        Node x = where.get(k);
        if (x != null) { x.v = v; unlink(x); pushBack(x); return; }
        x = new Node(); x.k = k; x.v = v; pushBack(x); where.put(k, x);
        if (where.size() > cap) { Node old = head.next; unlink(old); where.remove(old.k); }
    }
}`,
        python: `from collections import OrderedDict

class LRUCache:
    def __init__(self, cap):
        self.cap, self.d = cap, OrderedDict()    # dict + doubly linked list inside
    def get(self, k):
        if k not in self.d:
            return -1
        self.d.move_to_end(k)
        return self.d[k]
    def put(self, k, v):
        if k in self.d:
            self.d.move_to_end(k)
        self.d[k] = v
        if len(self.d) > self.cap:
            self.d.popitem(last=False)           # the least recent`,
        js: `class LRUCache {
  constructor(cap) { this.cap = cap; this.m = new Map(); }   // a Map keeps insertion order
  get(k) {
    if (!this.m.has(k)) return -1;
    const v = this.m.get(k);
    this.m.delete(k); this.m.set(k, v);                     // move to the back
    return v;
  }
  put(k, v) {
    this.m.delete(k);
    this.m.set(k, v);
    if (this.m.size > this.cap) this.m.delete(this.m.keys().next().value);
  }
}`,
        c: `/* nodes by key id (a small hash map gives the id); HEAD is a sentinel */
int prv[MAXK + 1], nxt[MAXK + 1], val[MAXK], in[MAXK], size = 0;
void unlink_(int x) { nxt[prv[x]] = nxt[x]; prv[nxt[x]] = prv[x]; }
void push_back(int x) { prv[x] = prv[HEAD]; nxt[x] = HEAD; nxt[prv[HEAD]] = x; prv[HEAD] = x; }
int get(int x) {
    if (!in[x]) return -1;
    unlink_(x); push_back(x); return val[x];
}
void put(int x, int v) {
    val[x] = v;
    if (in[x]) { unlink_(x); push_back(x); return; }
    in[x] = 1; size++; push_back(x);
    if (size > cap) { int old = nxt[HEAD]; unlink_(old); in[old] = 0; size--; }
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## The same pair, another job

        "First number seen exactly once" keeps the unique numbers in a linked list, in arrival order, with a map from number to node. A repeat unlinks its node in O(1). The answer is the head.
      `,
    },
    {
      t: 'viz',
      algo: 'des-first-unique-num',
      caption: 'A number joins at count 1 and leaves at count 2, and never comes back. A third copy changes nothing.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Capacity 2',
          ask: 'put 1, put 2, get 1, put 3. Who had to leave?',
          work: ['Order after two puts: 1 2.', 'get 1 moves it to the back: 2 1.', 'put 3: full, the front leaves.'],
          answer: '2',
        },
        {
          title: 'Writing counts as use',
          ask: 'Capacity 2: put 1, put 2, put 1 again, put 3. Who leaves?',
          work: ['The second put 1 uses key 1: order 2 1.', 'The front leaves.'],
          answer: '2',
        },
        {
          title: 'How many hits?',
          ask: 'Capacity 2, pages A B A C B. How many are found in the cache?',
          work: ['A, B: both missing. A: found. Order B A.', 'C: missing, B leaves. Order A C.', 'B: missing.'],
          answer: '1',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Processors', md: 'They keep recently used memory close by, and many use an approximation of LRU.' },
        { place: 'Databases', md: 'Pages of data read lately stay in memory, so the next question need not touch the disk.' },
        { place: 'Photo and map apps', md: 'Pictures you just saw are kept, and old ones are dropped first.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Remember the pairing',
      md: 'Hash map for **finding**, linked list for **order**. Whenever you need both "where is it?" and "which comes first?" in O(1), try this pair.',
    },
    {
      t: 'check',
      ids: ['des-q-ask-evict', 'des-q-lru-trace', 'des-q-lru-doubly', 'des-q-lru-update', 'des-q-lru-faults', 'des-q-lru-unique', 'des-q-lru-map'],
    },
    {
      t: 'deeper',
      title: 'Sentinels, library shortcuts and real caches',
      blocks: [
        {
          t: 'md',
          md: `
            **Sentinel nodes.** A dummy head (and tail) node means the list is never empty, so unlink and insert need no "is this the first node?" checks. Most bugs in hand-written LRU caches are missing null checks that a sentinel removes.

            **Library shortcuts.** Java's \`LinkedHashMap(cap, 0.75f, true)\` with \`removeEldestEntry\`, Python's \`OrderedDict\` and \`functools.lru_cache\`, and JavaScript's insertion-ordered \`Map\` are all a hash map threaded with a linked list. Interviewers usually want you to build it once by hand, then accept the shortcut.
          `,
        },
        {
          t: 'md',
          md: `
            **Real caches.** Strict LRU needs a pointer move on every read, which is costly when many threads read at once. Operating systems use the **clock** algorithm (one "used" bit per page and a hand that sweeps round); Redis samples a few keys and evicts the oldest of them.

            **Belady's bound.** The best possible policy evicts the item used furthest in the future. It cannot be built (it needs the future), but it measures how good LRU is on a trace.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 3. LFU cache ═══════════════════════════════ */

export const lfuCache: Page = {
  id: 'lfu-cache',
  title: 'LFU cache and O(1) counts',
  summary: 'Evict the least frequently used key, breaking ties by recency: one LRU list per use count, plus the smallest count. And max and min counts in O(1) with a list of buckets.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        LRU forgets that a key was popular yesterday. **Least frequently used** evicts the key with the fewest uses; among equals, the least recently used. The trick is to keep that order without ever sorting.
      `,
    },
    {
      t: 'why',
      problem: 'A tea stall has a shelf for 5 things. Tea is asked for 200 times a day. In one hour, five guests each ask once for something rare. LRU throws the tea out.',
      first: 'Count the uses of each item. To make room, look through all counts for the smallest.',
      hurts: 'That is O(n) for every eviction. A heap makes it O(log n), but every single use changes a count, so the heap is repaired all the time.',
      idea: 'A use changes a count by **exactly one**. So put items on shelves by count, and move an item one shelf up.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Frequency', md: 'How many times a key was used.' },
        { term: 'Bucket', md: 'All keys with the same frequency, oldest use first.' },
        { term: 'minf', md: 'The lowest shelf that has something on it.' },
        { term: 'Tie', md: 'Two keys with the same count. The one used longer ago goes.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-scene-tea',
      caption: 'The first shelf looks only at the last hour. The second one counts.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I need when the shelf is full?', md: 'The thing with the smallest count, and among equals the one unused longest.' },
        { ask: 'Why not simply sort by count?', md: 'Every use changes a count, so the order would be repaired all day.' },
        { ask: 'How much does one use change?', md: 'Exactly 1. So a thing never jumps, it only moves to the next higher shelf.' },
        { ask: 'What do I need on each shelf?', md: 'The oldest first, and removal from the middle. That is the list from the LRU cache, one per count.' },
        { ask: 'How do I know the lowest shelf?', md: 'A new thing has count 1. And when the lowest shelf runs empty by a use, its thing went one higher. So one number is enough: an **LFU cache** in O(1).' },
      ],
    },
    {
      t: 'steps',
      title: 'Capacity 2: put A, put B, get A, put C',
      items: [
        { title: 'Put A, put B', md: 'Shelf 1 holds A, B. The smallest count is 1.' },
        { title: 'Get A', md: 'A moves up. Shelf 1: B. Shelf 2: A.' },
        { title: 'Put C', md: 'Full. The lowest shelf with something on it is 1, so B goes.' },
        { title: 'C arrives', md: 'A new key has count 1. Shelf 1: C. Shelf 2: A.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-lfu',
      ask: [{ at: 'full', nth: 1, q: 'des-q-ask-lfu' }],
      caption: 'Bucket c holds the keys used c times, least recent first. A use moves a key up one bucket; eviction takes the front of the smallest non-empty bucket.',
    },
    {
      t: 'idea',
      md: '**Group keys by count; keep each group in recency order; remember minf, the smallest count.** A use moves a key from f to f + 1; minf only grows when its bucket empties, and an insert resets it to 1.',
      points: ['val[k], freq[k], bucket[f]', 'touch: move k from bucket f to f + 1', 'evict the front of bucket[minf], then insert with count 1'],
    },
    {
      t: 'code',
      title: 'LFU cache',
      code: {
        cpp: `class LFUCache {
    int cap, minf = 0;
    unordered_map<int, int> val, freq;
    unordered_map<int, list<int>> bucket;              // count -> keys, front = least recent
    unordered_map<int, list<int>::iterator> where;
    void touch(int k) {
        int f = freq[k]; bucket[f].erase(where[k]);
        if (bucket[f].empty() && minf == f) minf++;
        freq[k] = f + 1; bucket[f + 1].push_back(k); where[k] = prev(bucket[f + 1].end());
    }
public:
    LFUCache(int c) : cap(c) {}
    int get(int k) { if (!val.count(k)) return -1; touch(k); return val[k]; }
    void put(int k, int v) {
        if (val.count(k)) { val[k] = v; touch(k); return; }
        if ((int)val.size() == cap) {
            int old = bucket[minf].front(); bucket[minf].pop_front();
            val.erase(old); freq.erase(old); where.erase(old);
        }
        val[k] = v; freq[k] = 1; bucket[1].push_back(k); where[k] = prev(bucket[1].end()); minf = 1;
    }
};`,
        java: `class LFUCache {
    int cap, minf = 0;
    HashMap<Integer, Integer> val = new HashMap<>(), freq = new HashMap<>();
    HashMap<Integer, LinkedHashSet<Integer>> bucket = new HashMap<>();
    LFUCache(int cap) { this.cap = cap; }
    void touch(int k) {
        int f = freq.get(k); bucket.get(f).remove(k);
        if (bucket.get(f).isEmpty() && minf == f) minf++;
        freq.put(k, f + 1); bucket.computeIfAbsent(f + 1, z -> new LinkedHashSet<>()).add(k);
    }
    int get(int k) { if (!val.containsKey(k)) return -1; touch(k); return val.get(k); }
    void put(int k, int v) {
        if (val.containsKey(k)) { val.put(k, v); touch(k); return; }
        if (val.size() == cap) {
            int old = bucket.get(minf).iterator().next();
            bucket.get(minf).remove(old); val.remove(old); freq.remove(old);
        }
        val.put(k, v); freq.put(k, 1);
        bucket.computeIfAbsent(1, z -> new LinkedHashSet<>()).add(k); minf = 1;
    }
}`,
        python: `class LFUCache:
    def __init__(self, cap):
        self.cap, self.minf = cap, 0
        self.val, self.freq = {}, {}
        self.bucket = defaultdict(OrderedDict)   # count -> keys by recency
    def touch(self, k):
        f = self.freq[k]
        del self.bucket[f][k]
        if not self.bucket[f] and self.minf == f:
            self.minf += 1
        self.freq[k] = f + 1
        self.bucket[f + 1][k] = True
    def get(self, k):
        if k not in self.val: return -1
        self.touch(k); return self.val[k]
    def put(self, k, v):
        if k in self.val:
            self.val[k] = v; self.touch(k); return
        if len(self.val) == self.cap:
            old, _ = self.bucket[self.minf].popitem(last=False)
            del self.val[old], self.freq[old]
        self.val[k], self.freq[k] = v, 1
        self.bucket[1][k] = True; self.minf = 1`,
        js: `class LFUCache {
  constructor(cap) { this.cap = cap; this.minf = 0; this.val = new Map(); this.freq = new Map(); this.bucket = new Map(); }
  add(f, k) { if (!this.bucket.has(f)) this.bucket.set(f, new Set()); this.bucket.get(f).add(k); }
  touch(k) {
    const f = this.freq.get(k), b = this.bucket.get(f);
    b.delete(k);
    if (b.size === 0 && this.minf === f) this.minf++;
    this.freq.set(k, f + 1); this.add(f + 1, k);
  }
  get(k) { if (!this.val.has(k)) return -1; this.touch(k); return this.val.get(k); }
  put(k, v) {
    if (this.val.has(k)) { this.val.set(k, v); this.touch(k); return; }
    if (this.val.size === this.cap) {
      const b = this.bucket.get(this.minf), old = b.values().next().value;
      b.delete(old); this.val.delete(old); this.freq.delete(old);
    }
    this.val.set(k, v); this.freq.set(k, 1); this.add(1, k); this.minf = 1;
  }
}`,
        c: `/* keys are node ids 0..MAXK-1; node MAXK + f is the sentinel of the list for count f */
void touch(int x) {
    int f = freq[x];
    unlink_(x);
    if (nxt[MAXK + f] == MAXK + f && minf == f) minf = f + 1;   /* bucket f emptied */
    freq[x] = f + 1;
    push_back(MAXK + f + 1, x);
}
void put(int x, int v) {
    if (in[x]) { val[x] = v; touch(x); return; }
    if (size == cap) { int old = nxt[MAXK + minf]; unlink_(old); in[old] = 0; size--; }
    in[x] = 1; size++; val[x] = v; freq[x] = 1; push_back(MAXK + 1, x); minf = 1;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Counts that move by one

        The same bucket idea answers "largest and smallest count" in O(1). Keep a sorted linked list of the counts present. A key's new count is always right next to its old one, so the list stays sorted without a search.
      `,
    },
    {
      t: 'viz',
      algo: 'des-all-one',
      caption: 'Max is the last bucket and min the first. A new bucket is made beside the old one, and an empty bucket is unlinked.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Capacity 2',
          ask: 'put A, get A, put B, put C. Who leaves?',
          work: ['A has count 2, B has count 1.', 'The lowest shelf is 1, and only B is on it.'],
          answer: 'B',
        },
        {
          title: 'A tie',
          ask: 'Capacity 2: put A, put B, get A, get B, put C. Who leaves?',
          work: ['Both have count 2.', 'A was used before B.'],
          answer: 'A',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Redis', md: 'This popular in-memory store lets you choose between approximate LRU and approximate LFU eviction.' },
        { place: 'Content delivery', md: 'Files that many people ask for should stay close to them, even after a quiet hour.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'LRU or LFU?',
      md: 'LRU adapts quickly when interests change. LFU protects long-term favourites, but an old favourite can stay long after people stopped wanting it. Real caches often mix the two.',
    },
    {
      t: 'check',
      ids: ['des-q-ask-lfu', 'des-q-lfu-minf', 'des-q-lfu-tie', 'des-q-lfu-trace', 'des-q-lfu-vs-lru', 'des-q-allone-why', 'des-q-freq-tracker'],
    },
    {
      t: 'deeper',
      title: 'Why minf never needs a search, and cache policies in practice',
      blocks: [
        {
          t: 'md',
          md: `
            **The minf argument.** Only two things change counts: a touch (f → f + 1) and an insert (a new key with count 1). After a touch, the only count that can disappear is f, and then f + 1 exists (the touched key is there), so the new minimum is f + 1. After an insert, 1 is the smallest count possible. Eviction happens just before an insert, so whatever it empties does not matter.

            **Frequency tracker.** "Does any number occur exactly f times?" uses counts of counts: fc[f]. One more level of counting turns a scan into an array read.
          `,
        },
        {
          t: 'md',
          md: `
            **Pure LFU has a flaw:** a key that was hot an hour ago keeps a big count forever and never leaves. Real systems age the counts (halve them now and then) or combine recency and frequency: TinyLFU in the Caffeine Java cache, LFU with decay in Redis, ARC in ZFS.

            **Interview tip.** Say the tie rule before coding: "fewest uses, and among those the least recently used". Then the bucket-of-LRU-lists design follows.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 4. Iterators ═══════════════════════════════ */

export const iterators: Page = {
  id: 'iterators',
  title: 'Iterators',
  summary: 'hasNext and next over something that is not a flat array: a cache for peek, a stack for nested lists and trees, a queue for taking turns, and a pointer for run-length data.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        An iterator hands out values one at a time with \`next()\` and says whether more remain with \`hasNext()\`. Copying everything into an array first defeats the point: an iterator should do only the work each call needs.
      `,
    },
    {
      t: 'why',
      problem: 'A log file has 50 million lines. You want to read lines until you find the first error.',
      first: 'Load every line into an array, then loop over it.',
      hurts: 'All 50 million lines are read and stored, and the error may be on line 12.',
      idea: 'Use a **bookmark, not a photocopy**. Remember only where you are, and fetch the next line when somebody asks.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Iterator', md: 'An object that hands out one value at a time.' },
        { term: 'next and hasNext', md: 'Give me the next value. Is there one?' },
        { term: 'Lazy', md: 'Doing work only when its result is asked for.' },
        { term: 'Peek', md: 'Look at the next value without using it up.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-scene-log',
      caption: 'The photocopy reads everything first. The bookmark reads only what is asked for.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Do I need all lines to give one?', md: 'No. To give line 3, I need line 3 and the knowledge that I stood behind line 2.' },
        { ask: 'So what do I store between two calls?', md: 'Only the place where I stopped. Everything else is still in the source.' },
        { ask: 'What if there are lists inside lists?', md: 'When I go into an inner list, I must come back later. So I need one bookmark per level.' },
        { ask: 'Which bookmark is needed first?', md: 'The newest one: the innermost list ends first. So the bookmarks form a stack.' },
        { ask: 'So what is the method?', md: 'Ask "**if I am paused here, what do I need to continue?**" and store exactly that. That is an **iterator**.' },
      ],
    },
    {
      t: 'md',
      md: `## The one question to ask

"If I am paused right here, **what must I remember to continue?**"

- In an array: just an index.
- In several lists taking turns: an index for each, and whose turn it is.
- In nested lists: where I stopped in the inner list, and where to go on in every list around it. The innermost is finished first, so that is a stack.`,
    },
    {
      t: 'steps',
      title: 'Walk [1, [4, 6], 7] and pause after each value',
      items: [
        { title: 'next gives 1', md: 'Bookmark: outer list, position 1.' },
        { title: 'next meets a list', md: 'Remember to come back to outer position 2. Go inside and give 4. Bookmark: inner list, position 1.' },
        { title: 'next gives 6', md: 'The inner list is finished. Drop its bookmark.' },
        { title: 'next gives 7', md: 'The outer bookmark was waiting at position 2. The newest bookmark is always finished first, so they form a stack.' },
      ],
    },
    {
      t: 'viz',
      algo: 'des-peeking',
      caption: 'Read one value ahead. peek reads the cache; next returns it and refills it. The inner iterator is called exactly once per value.',
    },
    {
      t: 'idea',
      md: '**An iterator keeps the minimum state needed to produce the next value.** A cache for look-ahead, a stack for depth (nesting, trees), a queue for taking turns, a pointer and a remainder for compressed data.',
      points: ['Peek: one cached value', 'Nested or tree: a stack of positions', 'k lists in turns: a queue of iterators'],
    },
    {
      t: 'code',
      title: 'An in-order iterator over a BST',
      code: {
        cpp: `class BSTIterator {
    stack<TreeNode*> st;
    void pushLeft(TreeNode* x) { while (x) { st.push(x); x = x->left; } }
public:
    BSTIterator(TreeNode* root) { pushLeft(root); }
    int next() {
        TreeNode* x = st.top(); st.pop();
        pushLeft(x->right);                      // the right subtree comes next
        return x->val;
    }
    bool hasNext() { return !st.empty(); }
};`,
        java: `class BSTIterator {
    Deque<TreeNode> st = new ArrayDeque<>();
    BSTIterator(TreeNode root) { pushLeft(root); }
    void pushLeft(TreeNode x) { while (x != null) { st.push(x); x = x.left; } }
    int next() {
        TreeNode x = st.pop();
        pushLeft(x.right);                       // the right subtree comes next
        return x.val;
    }
    boolean hasNext() { return !st.isEmpty(); }
}`,
        python: `class BSTIterator:
    def __init__(self, root):
        self.st = []
        self.push_left(root)
    def push_left(self, x):
        while x:
            self.st.append(x); x = x.left
    def next(self):
        x = self.st.pop()
        self.push_left(x.right)                  # the right subtree comes next
        return x.val
    def hasNext(self):
        return bool(self.st)`,
        js: `class BSTIterator {
  constructor(root) { this.st = []; this.pushLeft(root); }
  pushLeft(x) { while (x) { this.st.push(x); x = x.left; } }
  next() {
    const x = this.st.pop();
    this.pushLeft(x.right);                      // the right subtree comes next
    return x.val;
  }
  hasNext() { return this.st.length > 0; }
}`,
        c: `TreeNode *st[MAXH]; int sp = 0;
void push_left(TreeNode *x) { while (x) { st[sp++] = x; x = x->left; } }
void init(TreeNode *root) { sp = 0; push_left(root); }
int next(void) {
    TreeNode *x = st[--sp];
    push_left(x->right);                         /* the right subtree comes next */
    return x->val;
}
int has_next(void) { return sp > 0; }`,
      },
    },
    {
      t: 'md',
      md: `
        ## A stack replaces recursion

        A nested list like [1,[4,[6]],[],7] is a tree. Walking it recursively uses the call stack; an iterator must pause between values, so it keeps that stack itself: (list, next index) pairs.
      `,
    },
    {
      t: 'viz',
      algo: 'des-flatten',
      caption: 'A sub-list is pushed, a finished list is popped. Empty lists are pushed and popped at once, giving nothing.',
    },
    {
      t: 'md',
      md: `**The same for a tree.** In order means: smallest first. So start by going left as far as you can and remember every node you passed. Those are the places you still have to come back to.`,
    },
    {
      t: 'viz',
      algo: 'des-bst-iter',
      ask: [{ at: 'next', nth: 1, q: 'des-q-ask-bst' }],
      caption: 'The stack holds the path of left children still to visit. After popping a node, go right once, then all the way left.',
    },
    {
      t: 'md',
      md: `
        ## Turns, and compressed data

        Taking turns over k lists is round-robin: a queue of iterators. Run-length data (3 × 8, 2 × 5) must never be expanded: keep the current run and how many copies are left.
      `,
    },
    {
      t: 'viz',
      algo: 'des-zigzag',
      caption: 'An iterator that still has elements goes to the back of the queue; one that has run out simply leaves.',
    },
    {
      t: 'viz',
      algo: 'des-rle',
      caption: 'next n eats whole runs while n is bigger, then takes the rest from one run. The pointer only moves forward.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Look without taking',
          ask: 'An iterator over 4, 9 with peek(). What do next, peek, peek, next give?',
          work: ['next gives 4.', 'peek fetches 9 and keeps it; again 9.', 'next hands out the kept 9.'],
          answer: '4, 9, 9, 9',
        },
        {
          title: 'Packed data',
          ask: '[3 × a, 1 × b] and next(2), then next(2). What comes out?',
          work: ['next(2): two a are used, 1 is left. Gives a.', 'next(2): the last a and the b. Gives b.'],
          answer: 'a, then b',
        },
        {
          title: 'Taking turns',
          ask: 'Lists 1 2 and 5 6 7, in turns. In which order?',
          work: ['1, 5, 2, 6.', 'The first list is empty, so it does not come back.', '7.'],
          answer: '1 5 2 6 7',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Loops', md: '`for x in …` in Python and the for-each loop in Java call an iterator for you.' },
        { place: 'Databases', md: 'A cursor hands out the rows of a large result a few at a time.' },
        { place: 'Endless feeds', md: 'The next posts are fetched when you scroll to them.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'You use them daily',
      md: 'A `for … of` loop in JavaScript, `for x in …` in Python and the for-each loop in Java all call an iterator behind the scenes.',
    },
    {
      t: 'check',
      ids: ['des-q-ask-bst', 'des-q-it-peek', 'des-q-it-flatten', 'des-q-it-bst-memory', 'des-q-it-zigzag', 'des-q-it-rle', 'des-q-it-amortised'],
    },
    {
      t: 'deeper',
      title: 'Lazy iteration everywhere',
      blocks: [
        {
          t: 'md',
          md: `
            **Generators.** Python's \`yield\`, JavaScript's \`function*\` and C#'s \`yield return\` write iterators as ordinary loops: the language saves the paused state for you. A recursive generator for a nested list is three lines, but each value climbs back through every level, and deep nesting can hit the recursion limit. The explicit stack has neither problem.

            **Amortised O(1).** The BST iterator's \`next\` can push h nodes once, but each node is pushed and popped only once over the whole walk: n calls cost O(n) in total.
          `,
        },
        {
          t: 'md',
          md: `
            **Morris traversal** walks a tree in order with O(1) extra memory by temporarily threading right pointers back to ancestors (the binary trees chapter). It is a good answer to "can you do it without the stack?", but it changes the tree while it runs.

            **Iterator rules.** Do not change a collection while iterating it (Java throws ConcurrentModificationException). Decide what \`next\` does when nothing is left: throw, or return a marker.
          `,
        },
      ],
    },
  ],
}
