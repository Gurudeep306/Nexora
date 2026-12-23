"""Design problems — judged problems (docs/dsa/PLAN.md, chapter 3.4).

Every problem is a class to build, driven by a list of operations. Expected
outputs come from the reference `sol_*`; where the fast design is not obviously
right it is checked against a slow, obviously correct version first.
"""
import bisect
import heapq
import random
import string
from collections import Counter, OrderedDict, defaultdict, deque
from lib import *  # noqa: F401,F403

T = 'design'


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        a, b = fast(s), brute(s)
        assert a == b, (s, a, b)


def lines(s):
    return s.strip('\n').split('\n')


def ops_input(head, ops):
    return f"{head}\n" + '\n'.join(ops) + '\n'


def word(lo=1, hi=6, alpha='abcdef'):
    return ''.join(random.choice(alpha) for _ in range(random.randint(lo, hi)))


# ═══════════════════════════════ thinking-in-apis ═══════════════════════════════

def sol_bank(s):
    L = lines(s)
    n = int(L[0])
    bal = [0] + list(map(int, L[1].split()))
    q = int(L[2])
    out = []
    ok = lambda a: 1 <= a <= n
    for line in L[3:3 + q]:
        p = line.split()
        if p[0] == 'deposit':
            a, x = int(p[1]), int(p[2])
            r = ok(a)
            if r:
                bal[a] += x
        elif p[0] == 'withdraw':
            a, x = int(p[1]), int(p[2])
            r = ok(a) and bal[a] >= x
            if r:
                bal[a] -= x
        else:
            a, b, x = int(p[1]), int(p[2]), int(p[3])
            r = ok(a) and ok(b) and bal[a] >= x
            if r:
                bal[a] -= x
                bal[b] += x
        out.append('true' if r else 'false')
    return '\n'.join(out)


def gen_bank(n, q, hi=100):
    ops = []
    for _ in range(q):
        r = random.random()
        acc = lambda: random.randint(0, n + 1) if random.random() < 0.1 else random.randint(1, n)
        if r < 0.35:
            ops.append(f"deposit {acc()} {random.randint(1, hi)}")
        elif r < 0.7:
            ops.append(f"withdraw {acc()} {random.randint(1, hi)}")
        else:
            ops.append(f"transfer {acc()} {acc()} {random.randint(1, hi)}")
    return f"{n}\n{fmt(random.randint(0, hi) for _ in range(n))}\n{q}\n" + '\n'.join(ops) + '\n'


add('des-c-bank', 'A simple bank', T, 'thinking-in-apis', 900, ['design', 'simulation'],
    '<p>A bank has accounts 1 to n with starting balances. Carry out q operations and print <code>true</code> if each one succeeds, or <code>false</code> if it is refused (and changes nothing):</p>'
    '<ul><li><code>deposit a x</code>: refused if account a does not exist.</li>'
    '<li><code>withdraw a x</code>: refused if a does not exist or holds less than x.</li>'
    '<li><code>transfer a b x</code>: from a to b; refused if either account does not exist or a holds less than x. A transfer from an account to itself is allowed.</li></ul>',
    '<p>The first line holds <code>n</code> (1 ≤ n ≤ 10<sup>5</sup>), the second the n starting balances (0 to 10<sup>12</sup>), the third <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>). Then q operations; 1 ≤ x ≤ 10<sup>12</sup>, and account numbers are between 0 and n + 1.</p>',
    '<p>One line per operation.</p>',
    sol_bank,
    samples=["2\n10 100\n5\nwithdraw 1 10\ntransfer 2 1 20\ndeposit 3 5\ntransfer 1 2 50\nwithdraw 2 80\n"],
    edge=["1\n0\n2\nwithdraw 1 1\ndeposit 1 1\n", "1\n5\n1\ntransfer 1 1 5\n"],
    rand=lambda: gen_bank(random.randint(1, 6), random.randint(5, 40)), n_rand=6,
    large=lambda: gen_bank(1000, 20000, 10**12), viz='des-bank')


def sol_browser(s):
    L = lines(s)
    hist = [L[0].strip()]
    cur = 0
    q = int(L[1])
    out = []
    for line in L[2:2 + q]:
        p = line.split()
        if p[0] == 'visit':
            del hist[cur + 1:]
            hist.append(p[1])
            cur += 1
        elif p[0] == 'back':
            cur = max(0, cur - int(p[1]))
            out.append(hist[cur])
        else:
            cur = min(len(hist) - 1, cur + int(p[1]))
            out.append(hist[cur])
    return '\n'.join(out) if out else 'NONE'


def brute_browser(s):
    L = lines(s)
    back, fwd, cur = [], [], L[0].strip()
    out = []
    for line in L[2:2 + int(L[1])]:
        p = line.split()
        if p[0] == 'visit':
            back.append(cur)
            cur = p[1]
            fwd = []
        elif p[0] == 'back':
            for _ in range(int(p[1])):
                if back:
                    fwd.append(cur)
                    cur = back.pop()
            out.append(cur)
        else:
            for _ in range(int(p[1])):
                if fwd:
                    back.append(cur)
                    cur = fwd.pop()
            out.append(cur)
    return '\n'.join(out) if out else 'NONE'


def gen_browser(q, kmax=4):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"visit {word(2, 5)}.com")
        elif r < 0.75:
            ops.append(f"back {random.randint(1, kmax)}")
        else:
            ops.append(f"forward {random.randint(1, kmax)}")
    return f"home.com\n{q}\n" + '\n'.join(ops) + '\n'


check(sol_browser, brute_browser, lambda: gen_browser(random.randint(1, 25)))

add('des-c-browser', 'Browser history', T, 'thinking-in-apis', 1000, ['design', 'array', 'stack'],
    '<p>A browser starts on a home page. Support:</p>'
    '<ul><li><code>visit url</code>: open url from the current page; all forward history is cleared.</li>'
    '<li><code>back k</code>: go back up to k pages (stop at the first page) and print the current page.</li>'
    '<li><code>forward k</code>: go forward up to k pages and print the current page.</li></ul>'
    '<p>Print <code>NONE</code> if nothing was printed.</p>',
    '<p>The first line is the home page; the second <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations. URLs are 1 to 20 characters without spaces; 1 ≤ k ≤ 100.</p>',
    '<p>One line per <code>back</code> or <code>forward</code>.</p>',
    sol_browser,
    samples=["leetcode.com\n8\nvisit google.com\nvisit facebook.com\nvisit youtube.com\nback 1\nback 1\nforward 1\nvisit linkedin.com\nforward 2\n"],
    edge=["a.com\n1\nback 5\n", "a.com\n1\nvisit b.com\n", "a.com\n3\nvisit b.com\nback 1\nforward 9\n"],
    rand=lambda: gen_browser(random.randint(5, 60)), n_rand=6,
    large=lambda: gen_browser(20000, 100), viz='des-browser')


def sol_parking(s):
    L = lines(s)
    cap = list(map(int, L[0].split()))
    used = [0, 0, 0]
    out = []
    for line in L[2:2 + int(L[1])]:
        op, t = line.split()
        t = int(t) - 1
        if op == 'park':
            r = used[t] < cap[t]
            used[t] += r
        else:
            r = used[t] > 0
            used[t] -= r
        out.append('true' if r else 'false')
    return '\n'.join(out)


def gen_parking(q, hi=3):
    return f"{random.randint(0, hi)} {random.randint(0, hi)} {random.randint(0, hi)}\n{q}\n" + '\n'.join(
        f"{random.choice(['park', 'park', 'leave'])} {random.randint(1, 3)}" for _ in range(q)) + '\n'


add('des-c-parking', 'A parking lot', T, 'thinking-in-apis', 800, ['design', 'simulation'],
    '<p>A parking lot has <code>big</code>, <code>medium</code> and <code>small</code> spaces. A car of type 1 (big), 2 (medium) or 3 (small) may only use a space of its own type.</p>'
    '<ul><li><code>park t</code>: print <code>true</code> and fill a space of type t if one is free, else <code>false</code>.</li>'
    '<li><code>leave t</code>: print <code>true</code> and free a space of type t if a car of that type is parked, else <code>false</code>.</li></ul>',
    '<p>The first line holds big, medium and small (0 to 10<sup>9</sup>); the second <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations.</p>',
    '<p>One line per operation.</p>',
    sol_parking,
    samples=["1 1 0\n4\npark 1\npark 2\npark 3\npark 1\n"],
    edge=["0 0 0\n2\npark 2\nleave 2\n", "1 0 0\n3\nleave 1\npark 1\nleave 1\n"],
    rand=lambda: gen_parking(random.randint(5, 40)), n_rand=6,
    large=lambda: gen_parking(20000, 2000), viz='des-bank')


def sol_ordered_stream(s):
    L = lines(s)
    n = int(L[0])
    vals = [None] * (n + 2)
    ptr = 1
    out = []
    for line in L[2:2 + int(L[1])]:
        i, v = line.split()
        vals[int(i)] = v
        chunk = []
        while ptr <= n and vals[ptr] is not None:
            chunk.append(vals[ptr])
            ptr += 1
        out.append(' '.join(chunk) if chunk else '-')
    return '\n'.join(out)


def gen_ostream(n, k=None):
    k = n if k is None else k
    ids = random.sample(range(1, n + 1), k)
    return f"{n}\n{k}\n" + '\n'.join(f"{i} {word(1, 5, 'abcdefghijklmnopqrstuvwxyz')}" for i in ids) + '\n'


add('des-c-ordered-stream', 'An ordered stream', T, 'thinking-in-apis', 1000, ['design', 'array', 'pointer'],
    '<p>Values with ids 1 to n arrive in any order, each id once. A pointer starts at id 1. After each arrival, release every value from the pointer onwards that has arrived, moving the pointer past them, and print the released values in id order (or <code>-</code> if none).</p>',
    '<p>The first line holds <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>), the second <code>k</code> (1 ≤ k ≤ n), then k lines <code>id value</code> with distinct ids; values are lowercase words of 1 to 5 letters.</p>',
    '<p>k lines.</p>',
    sol_ordered_stream,
    samples=["5\n5\n3 ccc\n1 aaa\n2 bbb\n5 eee\n4 ddd\n"],
    edge=["1\n1\n1 x\n", "3\n2\n3 c\n2 b\n"],
    rand=lambda: gen_ostream(random.randint(1, 30)), n_rand=6,
    large=lambda: gen_ostream(LARGE), viz='des-ordered-stream')


# ═══════════════════════════════ lru-cache ═══════════════════════════════

def sol_lru(s):
    L = lines(s)
    cap, q = map(int, L[0].split())
    c = OrderedDict()
    out = []
    for line in L[1:1 + q]:
        p = line.split()
        k = int(p[1])
        if p[0] == 'get':
            if k in c:
                c.move_to_end(k)
                out.append(str(c[k]))
            else:
                out.append('-1')
        else:
            v = int(p[2])
            if k in c:
                c.move_to_end(k)
            c[k] = v
            if len(c) > cap:
                c.popitem(last=False)
    return '\n'.join(out) if out else 'NONE'


def brute_lru(s):
    L = lines(s)
    cap, q = map(int, L[0].split())
    items, last, t = {}, {}, 0
    out = []
    for line in L[1:1 + q]:
        p = line.split()
        k = int(p[1])
        t += 1
        if p[0] == 'get':
            if k in items:
                last[k] = t
                out.append(str(items[k]))
            else:
                out.append('-1')
        else:
            items[k] = int(p[2])
            last[k] = t
            if len(items) > cap:
                old = min(items, key=lambda x: last[x])
                del items[old]
                del last[old]
    return '\n'.join(out) if out else 'NONE'


def gen_cache_ops(cap, q, keys=8, vmax=99):
    ops = []
    for _ in range(q):
        k = random.randint(1, keys)
        ops.append(f"get {k}" if random.random() < 0.45 else f"put {k} {random.randint(0, vmax)}")
    return f"{cap} {q}\n" + '\n'.join(ops) + '\n'


check(sol_lru, brute_lru, lambda: gen_cache_ops(random.randint(1, 4), random.randint(1, 30)))

add('des-c-lru', 'LRU cache', T, 'lru-cache', 1500, ['design', 'hash map', 'linked list'],
    '<p>Build a cache that holds at most <code>cap</code> keys and evicts the <b>least recently used</b> key when it is over capacity. Both <code>get</code> and <code>put</code> count as a use.</p>'
    '<ul><li><code>get k</code>: print the value of key k, or −1 if it is not cached.</li>'
    '<li><code>put k v</code>: set the value of k (insert or update). If this makes the cache hold more than cap keys, remove the least recently used one.</li></ul>'
    '<p>Both operations must be O(1). Print <code>NONE</code> if nothing was printed.</p>',
    '<p>The first line holds <code>cap</code> and <code>q</code> (1 ≤ cap ≤ 10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>); then q operations, keys and values from 0 to 10<sup>9</sup>.</p>',
    '<p>One line per <code>get</code>.</p>',
    sol_lru,
    samples=["2 9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4\n"],
    edge=["1 4\nput 2 1\nget 2\nput 3 2\nget 2\n", "2 4\nput 1 1\nput 1 5\nput 2 2\nget 1\n", "1 1\nput 5 5\n"],
    rand=lambda: gen_cache_ops(random.randint(1, 5), random.randint(10, 60)), n_rand=6,
    large=lambda: gen_cache_ops(500, 20000, 2000, 10**9), viz='des-lru')


def sol_lru_misses(s):
    v = ints(s)
    c, n = v[0], v[1]
    pages = v[2:2 + n]
    cache = OrderedDict()
    miss = 0
    for p in pages:
        if p in cache:
            cache.move_to_end(p)
        else:
            miss += 1
            cache[p] = True
            if len(cache) > c:
                cache.popitem(last=False)
    return str(miss)


def brute_lru_misses(s):
    v = ints(s)
    c, n = v[0], v[1]
    pages = v[2:2 + n]
    order, miss = [], 0
    for p in pages:
        if p in order:
            order.remove(p)
        else:
            miss += 1
            if len(order) == c:
                order.pop(0)
        order.append(p)
    return str(miss)


def gen_pages(c, n, hi=8):
    return f"{c} {n}\n{fmt(random.randint(1, hi) for _ in range(n))}\n"


check(sol_lru_misses, brute_lru_misses, lambda: gen_pages(random.randint(1, 4), random.randint(1, 20)))

add('des-c-lru-misses', 'Page faults under LRU', T, 'lru-cache', 1200, ['design', 'operating systems', 'hash map'],
    '<p>Memory holds <code>c</code> pages. Pages are requested in order; a request for a page not in memory is a <b>page fault</b>: the page is loaded, and if memory is then over capacity the least recently used page is removed. Count the page faults.</p>',
    '<p>The first line holds <code>c</code> and <code>n</code> (1 ≤ c, n ≤ 2·10<sup>5</sup>). The second line holds n page numbers from 1 to 10<sup>9</sup>.</p>',
    '<p>One integer.</p>',
    sol_lru_misses,
    samples=["3 12\n7 0 1 2 0 3 0 4 2 3 0 3\n", "4 7\n1 2 3 4 1 2 5\n"],
    edge=["1 3\n5 5 5\n", "2 4\n1 2 3 1\n"],
    rand=lambda: gen_pages(random.randint(1, 6), random.randint(10, 60), 10), n_rand=6,
    large=lambda: gen_pages(800, LARGE, 2000), viz='des-lru')


def sol_lru_bytes(s):
    L = lines(s)
    B, q = map(int, L[0].split())
    c = OrderedDict()
    used = 0
    out = []
    for line in L[1:1 + q]:
        p = line.split()
        k = int(p[1])
        if p[0] == 'get':
            if k in c:
                c.move_to_end(k)
                out.append(str(c[k]))
            else:
                out.append('-1')
        else:
            sz = int(p[2])
            if k in c:
                used -= c.pop(k)
            c[k] = sz
            used += sz
            ev = 0
            while used > B:
                _, osz = c.popitem(last=False)
                used -= osz
                ev += 1
            out.append(f"evicted {ev}")
    return '\n'.join(out)


def brute_lru_bytes(s):
    L = lines(s)
    B, q = map(int, L[0].split())
    order, size = [], {}
    out = []
    for line in L[1:1 + q]:
        p = line.split()
        k = int(p[1])
        if p[0] == 'get':
            if k in size:
                order.remove(k)
                order.append(k)
                out.append(str(size[k]))
            else:
                out.append('-1')
        else:
            if k in size:
                order.remove(k)
            size[k] = int(p[2])
            order.append(k)
            ev = 0
            while sum(size[x] for x in order) > B:
                old = order.pop(0)
                del size[old]
                ev += 1
            out.append(f"evicted {ev}")
    return '\n'.join(out)


def gen_bytes(B, q, keys=8):
    ops = []
    for _ in range(q):
        k = random.randint(1, keys)
        ops.append(f"get {k}" if random.random() < 0.4 else f"put {k} {random.randint(1, B)}")
    return f"{B} {q}\n" + '\n'.join(ops) + '\n'


check(sol_lru_bytes, brute_lru_bytes, lambda: gen_bytes(random.randint(1, 12), random.randint(1, 25)))

add('des-c-lru-bytes', 'LRU cache with a byte budget', T, 'lru-cache', 1700, ['design', 'hash map', 'linked list'],
    '<p>Items have sizes, and the cache may hold at most <code>B</code> bytes in total. Recency works as in an LRU cache (get and put both count as a use).</p>'
    '<ul><li><code>get k</code>: print the size stored for k, or −1.</li>'
    '<li><code>put k size</code>: store k with this size (replacing any old entry for k, which then becomes the most recently used). Then, while the total size is over B, remove the least recently used key. Print <code>evicted e</code>, the number of keys removed. Every size is at most B, so the new key always fits.</li></ul>',
    '<p>The first line holds <code>B</code> and <code>q</code> (1 ≤ B ≤ 10<sup>9</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>); then q operations, keys from 0 to 10<sup>9</sup>.</p>',
    '<p>One line per operation.</p>',
    sol_lru_bytes,
    samples=["10 6\nput 1 4\nput 2 5\nget 1\nput 3 3\nget 2\nput 4 10\n"],
    edge=["5 2\nput 1 5\nput 2 5\n", "5 3\nput 1 3\nput 1 5\nget 1\n"],
    rand=lambda: gen_bytes(random.randint(3, 20), random.randint(10, 50)), n_rand=6,
    large=lambda: gen_bytes(10**6, 20000, 3000), viz='des-lru')


def sol_first_unique_num(s):
    L = lines(s)
    nums = list(map(int, L[1].split())) if L[1].strip() else []
    cnt = Counter()
    od = OrderedDict()
    out = []

    def add_num(x):
        cnt[x] += 1
        if cnt[x] == 1:
            od[x] = True
        elif x in od:
            del od[x]

    for x in nums:
        add_num(x)
    for line in L[3:3 + int(L[2])]:
        p = line.split()
        if p[0] == 'add':
            add_num(int(p[1]))
        else:
            out.append(str(next(iter(od))) if od else '-1')
    return '\n'.join(out) if out else 'NONE'


def brute_first_unique_num(s):
    L = lines(s)
    seq = list(map(int, L[1].split())) if L[1].strip() else []
    out = []
    for line in L[3:3 + int(L[2])]:
        p = line.split()
        if p[0] == 'add':
            seq.append(int(p[1]))
        else:
            c = Counter(seq)
            out.append(str(next((x for x in seq if c[x] == 1), -1)))
    return '\n'.join(out) if out else 'NONE'


def gen_fun(n, q, hi=6):
    ops = [f"add {random.randint(1, hi)}" if random.random() < 0.6 else 'show' for _ in range(q)]
    return f"{n}\n{fmt(random.randint(1, hi) for _ in range(n))}\n{q}\n" + '\n'.join(ops) + '\n'


check(sol_first_unique_num, brute_first_unique_num, lambda: gen_fun(random.randint(1, 6), random.randint(1, 15)))

add('des-c-first-unique-num', 'First unique number', T, 'lru-cache', 1300, ['design', 'hash map', 'linked list'],
    '<p>Start with a queue of numbers. Support <code>add x</code> (append x) and <code>show</code> (print the first number in the queue that occurs exactly once, or −1). Every operation must be O(1).</p>',
    '<p>The first line holds <code>n</code> (1 ≤ n ≤ 10<sup>5</sup>), the second n numbers, the third <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations. Numbers are from 1 to 10<sup>9</sup>.</p>',
    '<p>One line per <code>show</code> (<code>NONE</code> if there is none).</p>',
    sol_first_unique_num,
    samples=["4\n2 3 5 2\n5\nshow\nadd 5\nshow\nadd 3\nshow\n"],
    edge=["1\n7\n1\nshow\n", "2\n1 1\n2\nadd 2\nshow\n"],
    rand=lambda: gen_fun(random.randint(1, 10), random.randint(10, 50), 9), n_rand=6,
    large=lambda: gen_fun(5000, 20000, 10000), viz='des-first-unique-num')


# ═══════════════════════════════ lfu-cache ═══════════════════════════════

def sol_lfu(s):
    L = lines(s)
    cap, q = map(int, L[0].split())
    val, freq = {}, {}
    buckets = defaultdict(OrderedDict)
    minf = 0
    out = []

    def touch(k):
        nonlocal minf
        f = freq[k]
        del buckets[f][k]
        if not buckets[f]:
            del buckets[f]
            if minf == f:
                minf = f + 1
        freq[k] = f + 1
        buckets[f + 1][k] = True

    for line in L[1:1 + q]:
        p = line.split()
        k = int(p[1])
        if p[0] == 'get':
            if k in val:
                touch(k)
                out.append(str(val[k]))
            else:
                out.append('-1')
        else:
            v = int(p[2])
            if k in val:
                val[k] = v
                touch(k)
                continue
            if len(val) == cap:
                old, _ = buckets[minf].popitem(last=False)
                if not buckets[minf]:
                    del buckets[minf]
                del val[old]
                del freq[old]
            val[k] = v
            freq[k] = 1
            buckets[1][k] = True
            minf = 1
    return '\n'.join(out) if out else 'NONE'


def brute_lfu(s):
    L = lines(s)
    cap, q = map(int, L[0].split())
    val, freq, last, t = {}, {}, {}, 0
    out = []
    for line in L[1:1 + q]:
        p = line.split()
        k = int(p[1])
        t += 1
        if p[0] == 'get':
            if k in val:
                freq[k] += 1
                last[k] = t
                out.append(str(val[k]))
            else:
                out.append('-1')
        else:
            if k in val:
                val[k] = int(p[2])
                freq[k] += 1
                last[k] = t
                continue
            if len(val) == cap:
                old = min(val, key=lambda x: (freq[x], last[x]))
                for d in (val, freq, last):
                    del d[old]
            val[k] = int(p[2])
            freq[k] = 1
            last[k] = t
    return '\n'.join(out) if out else 'NONE'


check(sol_lfu, brute_lfu, lambda: gen_cache_ops(random.randint(1, 4), random.randint(1, 30), 6))

add('des-c-lfu', 'LFU cache', T, 'lfu-cache', 1900, ['design', 'hash map', 'linked list'],
    '<p>Build a cache of capacity <code>cap</code> that evicts the <b>least frequently used</b> key; among keys with the same use count, it evicts the least recently used. A key’s count starts at 1 when it is inserted, and each <code>get</code> or <code>put</code> of an existing key adds 1.</p>'
    '<ul><li><code>get k</code>: print the value, or −1.</li>'
    '<li><code>put k v</code>: update an existing key, or insert a new one, first evicting one key if the cache already holds cap keys.</li></ul>'
    '<p>Both operations must be O(1). Print <code>NONE</code> if nothing was printed.</p>',
    '<p>The first line holds <code>cap</code> and <code>q</code> (1 ≤ cap ≤ 10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>); then q operations, keys and values from 0 to 10<sup>9</sup>.</p>',
    '<p>One line per <code>get</code>.</p>',
    sol_lfu,
    samples=["2 10\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nget 3\nput 4 4\nget 1\nget 3\nget 4\n"],
    edge=["1 4\nput 1 1\nget 1\nput 2 2\nget 1\n", "1 1\nput 3 3\n"],
    rand=lambda: gen_cache_ops(random.randint(1, 5), random.randint(10, 60), 8), n_rand=6,
    large=lambda: gen_cache_ops(500, 20000, 2000, 10**9), viz='des-lfu')


def sol_all_one(s):
    L = lines(s)
    cnt = {}
    buckets = {}         # count -> set of keys
    out = []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'inc':
            k = p[1]
            c = cnt.get(k, 0)
            if c:
                buckets[c].discard(k)
                if not buckets[c]:
                    del buckets[c]
            cnt[k] = c + 1
            buckets.setdefault(c + 1, set()).add(k)
        elif p[0] == 'dec':
            k = p[1]
            if k not in cnt:
                continue
            c = cnt[k]
            buckets[c].discard(k)
            if not buckets[c]:
                del buckets[c]
            if c == 1:
                del cnt[k]
            else:
                cnt[k] = c - 1
                buckets.setdefault(c - 1, set()).add(k)
        elif p[0] == 'max':
            out.append(str(max(buckets) if buckets else 0))
        else:
            out.append(str(min(buckets) if buckets else 0))
    return '\n'.join(out) if out else 'NONE'


def brute_all_one(s):
    L = lines(s)
    cnt = Counter()
    out = []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'inc':
            cnt[p[1]] += 1
        elif p[0] == 'dec':
            if cnt[p[1]] > 0:
                cnt[p[1]] -= 1
        else:
            vals = [v for v in cnt.values() if v > 0]
            out.append(str((max(vals) if p[0] == 'max' else min(vals)) if vals else 0))
    return '\n'.join(out) if out else 'NONE'


def gen_all_one(q, keys='abcde'):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"inc {random.choice(keys)}")
        elif r < 0.7:
            ops.append(f"dec {random.choice(keys)}")
        else:
            ops.append(random.choice(['max', 'min']))
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_all_one, brute_all_one, lambda: gen_all_one(random.randint(1, 30)))


def gen_all_one_large():
    keys = [word(3, 8, string.ascii_lowercase) for _ in range(3000)]
    ops = []
    for _ in range(20000):
        r = random.random()
        if r < 0.5:
            ops.append(f"inc {random.choice(keys)}")
        elif r < 0.75:
            ops.append(f"dec {random.choice(keys)}")
        else:
            ops.append(random.choice(['max', 'min']))
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('des-c-all-one', 'Counts in O(1): max and min', T, 'lfu-cache', 1900, ['design', 'hash map', 'linked list'],
    '<p>Keep a count for each string key. Support:</p>'
    '<ul><li><code>inc k</code>: add 1 to k’s count (a new key starts at 1).</li>'
    '<li><code>dec k</code>: subtract 1; a key whose count reaches 0 is removed. Ignore it if k is absent.</li>'
    '<li><code>max</code> / <code>min</code>: print the largest / smallest count among the keys present, or 0 if there are none.</li></ul>'
    '<p>Every operation must be O(1) (counts change by one at a time: use a list of count buckets).</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations. Keys are 1 to 10 lowercase letters.</p>',
    '<p>One line per <code>max</code> or <code>min</code> (<code>NONE</code> if there is none).</p>',
    sol_all_one,
    samples=["7\ninc a\ninc b\ninc a\nmax\nmin\ndec a\nmax\n"],
    edge=["2\nmax\nmin\n", "3\ninc x\ndec x\nmin\n", "2\ndec q\nmax\n"],
    rand=lambda: gen_all_one(random.randint(10, 60)), n_rand=6,
    large=gen_all_one_large, viz='des-all-one')


def sol_freq_tracker(s):
    L = lines(s)
    cnt, fc = Counter(), Counter()
    out = []
    for line in L[1:1 + int(L[0])]:
        op, x = line.split()
        x = int(x)
        if op == 'add':
            fc[cnt[x]] -= 1
            cnt[x] += 1
            fc[cnt[x]] += 1
        elif op == 'delete':
            if cnt[x] > 0:
                fc[cnt[x]] -= 1
                cnt[x] -= 1
                fc[cnt[x]] += 1
        else:
            out.append('true' if fc[x] > 0 else 'false')
    return '\n'.join(out) if out else 'NONE'


def brute_freq_tracker(s):
    L = lines(s)
    cnt = Counter()
    out = []
    for line in L[1:1 + int(L[0])]:
        op, x = line.split()
        x = int(x)
        if op == 'add':
            cnt[x] += 1
        elif op == 'delete':
            if cnt[x] > 0:
                cnt[x] -= 1
        else:
            out.append('true' if any(v == x for v in cnt.values()) else 'false')
    return '\n'.join(out) if out else 'NONE'


def gen_ft(q, hi=5):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"add {random.randint(1, hi)}")
        elif r < 0.65:
            ops.append(f"delete {random.randint(1, hi)}")
        else:
            ops.append(f"has {random.randint(1, 4)}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_freq_tracker, brute_freq_tracker, lambda: gen_ft(random.randint(1, 30)))

add('des-c-freq-tracker', 'Frequency tracker', T, 'lfu-cache', 1400, ['design', 'hash map', 'counting'],
    '<p>Support <code>add x</code>, <code>delete x</code> (remove one copy of x, if there is one) and <code>has f</code>: print <code>true</code> if some number occurs exactly f times, else <code>false</code>. Every operation must be O(1).</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations, 1 ≤ x, f ≤ 10<sup>9</sup>.</p>',
    '<p>One line per <code>has</code> (<code>NONE</code> if there is none).</p>',
    sol_freq_tracker,
    samples=["6\nadd 3\nadd 3\nhas 2\ndelete 3\nhas 2\nhas 1\n"],
    edge=["1\nhas 1\n", "2\ndelete 4\nhas 1\n"],
    rand=lambda: gen_ft(random.randint(10, 60)), n_rand=6,
    large=lambda: gen_ft(20000, 3000), viz='des-all-one')


# ═══════════════════════════════ iterators ═══════════════════════════════

def sol_peeking(s):
    L = lines(s)
    a = L[1].split() if len(L) > 1 and L[1].strip() else []
    i = 0
    out = []
    for op in L[3:3 + int(L[2])]:
        op = op.strip()
        if op == 'hasNext':
            out.append('true' if i < len(a) else 'false')
        elif op == 'peek':
            out.append(a[i] if i < len(a) else 'NONE')
        else:
            out.append(a[i] if i < len(a) else 'NONE')
            i += i < len(a)
    return '\n'.join(out)


def gen_peek(n, q):
    return f"{n}\n{fmt(random.randint(-99, 99) for _ in range(n))}\n{q}\n" + '\n'.join(random.choice(['peek', 'next', 'next', 'hasNext']) for _ in range(q)) + '\n'


add('des-c-peeking', 'A peeking iterator', T, 'iterators', 1000, ['design', 'iterator'],
    '<p>Wrap an iterator over n numbers so it also supports <code>peek</code>: look at the next number without moving. Support <code>next</code> (print the next number and move on), <code>peek</code> and <code>hasNext</code> (<code>true</code>/<code>false</code>). <code>next</code> and <code>peek</code> print <code>NONE</code> when the numbers are used up. The inner iterator offers only next and hasNext: keep one cached value.</p>',
    '<p>The first line holds <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>), the second the numbers (|value| ≤ 10<sup>9</sup>), the third <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations.</p>',
    '<p>One line per operation.</p>',
    sol_peeking,
    samples=["3\n1 2 3\n5\nnext\npeek\nnext\nnext\nhasNext\n"],
    edge=["1\n5\n4\npeek\npeek\nnext\npeek\n", "1\n-1\n2\nhasNext\nnext\n"],
    rand=lambda: gen_peek(random.randint(1, 8), random.randint(5, 20)), n_rand=6,
    large=lambda: gen_peek(10000, 20000), viz='des-peeking')


def parse_nested(t):
    stack, cur, num = [], None, ''
    for ch in t:
        if ch == '[':
            new = []
            if cur is not None:
                cur.append(new)
                stack.append(cur)
            cur = new
            root = cur if not stack else root
        elif ch in ',]':
            if num:
                cur.append(int(num))
                num = ''
            if ch == ']' and stack:
                cur = stack.pop()
        elif ch != ' ':
            num += ch
    return root


def sol_flatten(s):
    nested = parse_nested(s.strip())
    out = []
    st = [(nested, 0)]
    while st:
        lst, i = st.pop()
        if i == len(lst):
            continue
        st.append((lst, i + 1))
        x = lst[i]
        if isinstance(x, list):
            st.append((x, 0))
        else:
            out.append(x)
    return fmt(out) if out else 'EMPTY'


def brute_flatten(s):
    import json
    def walk(x):
        if isinstance(x, list):
            for y in x:
                yield from walk(y)
        else:
            yield x
    out = list(walk(json.loads(s.strip())))
    return fmt(out) if out else 'EMPTY'


def gen_nested(budget, depth=0):
    parts = []
    while budget[0] > 0 and random.random() < 0.8:
        budget[0] -= 1
        if depth < 30 and random.random() < 0.3:
            parts.append(gen_nested(budget, depth + 1))
        else:
            parts.append(str(random.randint(-99, 99)))
    return '[' + ','.join(parts) + ']'


check(sol_flatten, brute_flatten, lambda: gen_nested([random.randint(0, 12)]) + '\n')

add('des-c-flatten', 'Flatten a nested list', T, 'iterators', 1300, ['design', 'iterator', 'stack'],
    '<p>A nested list holds numbers and other nested lists, like <code>[1,[4,[6]],[]]</code>. Write an iterator that returns the numbers in order (1, 4, 6) one at a time, using a stack of (list, position) pairs instead of flattening everything first. Print the numbers it returns, or <code>EMPTY</code> if there are none.</p>',
    '<p>One line: the nested list, at most 2·10<sup>5</sup> characters, nesting depth at most 1000, numbers from −10<sup>9</sup> to 10<sup>9</sup>.</p>',
    '<p>The numbers, separated by spaces.</p>',
    sol_flatten,
    samples=["[[1,1],2,[1,1]]\n", "[1,[4,[6]]]\n"],
    edge=["[]\n", "[[],[[]]]\n", "[[[[-5]]]]\n"],
    rand=lambda: gen_nested([random.randint(5, 40)]) + '\n', n_rand=6,
    large=lambda: '[' + '['.join(str(i) + ',' for i in range(900)) + '7' + ']' * 900 + '\n', viz='des-flatten')


def sol_zigzag(s):
    L = lines(s)
    k = int(L[0])
    lists = [list(map(int, L[1 + i].split()[1:])) for i in range(k)]
    q = deque((i, 0) for i in range(k) if lists[i])
    out = []
    while q:
        i, j = q.popleft()
        out.append(lists[i][j])
        if j + 1 < len(lists[i]):
            q.append((i, j + 1))
    return fmt(out) if out else 'EMPTY'


def brute_zigzag(s):
    L = lines(s)
    k = int(L[0])
    lists = [list(map(int, L[1 + i].split()[1:])) for i in range(k)]
    out = []
    for r in range(max((len(x) for x in lists), default=0)):
        for x in lists:
            if r < len(x):
                out.append(x[r])
    return fmt(out) if out else 'EMPTY'


def gen_zigzag(k, maxlen):
    rows = []
    for _ in range(k):
        m = random.randint(0, maxlen)
        rows.append(f"{m}" + (' ' + fmt(random.randint(-99, 99) for _ in range(m)) if m else ''))
    return f"{k}\n" + '\n'.join(rows) + '\n'


check(sol_zigzag, brute_zigzag, lambda: gen_zigzag(random.randint(1, 4), 5))

add('des-c-zigzag', 'Zigzag over k lists', T, 'iterators', 1100, ['design', 'iterator', 'queue'],
    '<p>Given k lists, return their elements in turns: the first of each list, then the second of each, and so on, skipping lists that have run out. Use a queue of iterators: take one, read its next element, and put it back if it has more.</p>',
    '<p>The first line holds <code>k</code> (1 ≤ k ≤ 10<sup>4</sup>). Each of the next k lines starts with the length m of a list, followed by its m numbers; the total length is at most 2·10<sup>5</sup>.</p>',
    '<p>All elements in zigzag order, or <code>EMPTY</code>.</p>',
    sol_zigzag,
    samples=["2\n2 1 2\n4 3 4 5 6\n", "3\n3 1 2 3\n1 4\n4 5 6 7 8\n"],
    edge=["1\n0\n", "2\n0\n1 9\n"],
    rand=lambda: gen_zigzag(random.randint(1, 6), 8), n_rand=6,
    large=lambda: gen_zigzag(200, 100), viz='des-zigzag')


def bst_build(vals):
    left, right, root = {}, {}, None
    for v in vals:
        if root is None:
            root = v
            continue
        cur = root
        while True:
            side = left if v < cur else right
            if cur in side:
                cur = side[cur]
            else:
                side[cur] = v
                break
    return root, left, right


def sol_bst_iter(s):
    L = lines(s)
    vals = list(map(int, L[1].split()))
    root, left, right = bst_build(vals)
    st = []

    def push_left(x):
        while x is not None:
            st.append(x)
            x = left.get(x)

    push_left(root)
    out = []
    for op in L[3:3 + int(L[2])]:
        if op.strip() == 'hasNext':
            out.append('true' if st else 'false')
        else:
            if not st:
                out.append('NONE')
                continue
            x = st.pop()
            out.append(str(x))
            push_left(right.get(x))
    return '\n'.join(out)


def brute_bst_iter(s):
    L = lines(s)
    srt = sorted(map(int, L[1].split()))
    i, out = 0, []
    for op in L[3:3 + int(L[2])]:
        if op.strip() == 'hasNext':
            out.append('true' if i < len(srt) else 'false')
        else:
            out.append(str(srt[i]) if i < len(srt) else 'NONE')
            i += i < len(srt)
    return '\n'.join(out)


def gen_bst(n, q, hi=50):
    vals = random.sample(range(1, hi + n), n)
    return f"{n}\n{fmt(vals)}\n{q}\n" + '\n'.join(random.choice(['next', 'next', 'hasNext']) for _ in range(q)) + '\n'


check(sol_bst_iter, brute_bst_iter, lambda: gen_bst(random.randint(1, 10), random.randint(1, 14)))

add('des-c-bst-iter', 'An iterator over a BST', T, 'iterators', 1500, ['design', 'iterator', 'binary search tree', 'stack'],
    '<p>Insert n distinct numbers, in the given order, into an empty binary search tree. Then iterate over the tree in sorted order with <code>next</code> (print the next number, or <code>NONE</code>) and <code>hasNext</code>. Use O(h) memory, where h is the tree’s height: a stack holding the path of left children.</p>',
    '<p>The first line holds <code>n</code> (1 ≤ n ≤ 10<sup>5</sup>), the second the numbers (distinct, 1 to 10<sup>9</sup>), the third <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations. The tree’s height is at most 2000.</p>',
    '<p>One line per operation.</p>',
    sol_bst_iter,
    samples=["5\n7 3 15 9 20\n7\nnext\nnext\nhasNext\nnext\nnext\nnext\nhasNext\n"],
    edge=["1\n4\n3\nhasNext\nnext\nnext\n", "3\n3 2 1\n3\nnext\nnext\nnext\n"],
    rand=lambda: gen_bst(random.randint(3, 20), random.randint(5, 30)), n_rand=6,
    large=lambda: gen_bst(15000, 20000, 10**9 - 20000), viz='des-bst-iter')


def sol_rle(s):
    L = lines(s)
    enc = list(map(int, L[1].split()))
    pairs = [[enc[i], enc[i + 1]] for i in range(0, len(enc), 2)]
    i = 0
    out = []
    for line in L[3:3 + int(L[2])]:
        n = int(line.split()[1])
        last = -1
        while i < len(pairs) and n > 0:
            if pairs[i][0] >= n:
                pairs[i][0] -= n
                last = pairs[i][1]
                n = 0
                if pairs[i][0] == 0:
                    i += 1
            else:
                n -= pairs[i][0]
                i += 1
        out.append(str(last if n == 0 else -1))
    return '\n'.join(out)


def brute_rle(s):
    L = lines(s)
    enc = list(map(int, L[1].split()))
    seq = []
    for i in range(0, len(enc), 2):
        seq += [enc[i + 1]] * enc[i]
    pos, out = 0, []
    for line in L[3:3 + int(L[2])]:
        n = int(line.split()[1])
        if pos + n <= len(seq):
            pos += n
            out.append(str(seq[pos - 1]))
        else:
            pos = len(seq)
            out.append('-1')
    return '\n'.join(out)


def gen_rle(m, q, cmax=4, nmax=5):
    enc = []
    for _ in range(m):
        enc += [random.randint(0, cmax), random.randint(1, 9)]
    return f"{2 * m}\n{fmt(enc)}\n{q}\n" + '\n'.join(f"next {random.randint(1, nmax)}" for _ in range(q)) + '\n'


check(sol_rle, brute_rle, lambda: gen_rle(random.randint(1, 4), random.randint(1, 8)))

add('des-c-rle', 'Run-length iterator', T, 'iterators', 1300, ['design', 'iterator'],
    '<p>A sequence is stored run-length encoded: pairs (count, value), so <code>3 8 0 9 2 5</code> means 8 8 8 5 5. Support <code>next n</code>: use up the next n elements and print the last one used up, or −1 if fewer than n are left (the sequence is then used up). Counts can be huge, so never expand the runs.</p>',
    '<p>The first line holds the even length of the encoding (2 to 2·10<sup>4</sup>), the second the encoding (counts 0 to 10<sup>9</sup>, values 1 to 10<sup>9</sup>), the third <code>q</code> (1 ≤ q ≤ 2·10<sup>4</sup>), then q lines <code>next n</code> with 1 ≤ n ≤ 10<sup>9</sup>.</p>',
    '<p>One line per operation.</p>',
    sol_rle,
    samples=["4\n3 8 2 5\n4\nnext 2\nnext 1\nnext 1\nnext 2\n"],
    edge=["2\n0 4\n1\nnext 1\n", "2\n1000000000 7\n2\nnext 999999999\nnext 1\n"],
    rand=lambda: gen_rle(random.randint(1, 8), random.randint(3, 15)), n_rand=6,
    large=lambda: gen_rle(10000, 20000, 10**9, 10**9), viz='des-rle')


# ═══════════════════════════════ hash-map ═══════════════════════════════

def sol_hashmap(s):
    L = lines(s)
    m, out = {}, []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'put':
            m[int(p[1])] = int(p[2])
        elif p[0] == 'get':
            out.append(str(m.get(int(p[1]), -1)))
        else:
            m.pop(int(p[1]), None)
    return '\n'.join(out) if out else 'NONE'


def gen_hashmap(q, keys=10):
    ops = []
    for _ in range(q):
        r = random.random()
        k = random.randint(0, keys)
        if r < 0.45:
            ops.append(f"put {k} {random.randint(0, 10**9)}")
        elif r < 0.8:
            ops.append(f"get {k}")
        else:
            ops.append(f"remove {k}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


add('des-c-hashmap', 'A hash map from scratch', T, 'hash-map', 1200, ['design', 'hashing'],
    '<p>Build a hash map without any built-in hash table: an array of buckets, a hash function, and chaining (or open addressing).</p>'
    '<ul><li><code>put k v</code>: insert or update.</li><li><code>get k</code>: print the value, or −1.</li><li><code>remove k</code>: delete k if present.</li></ul>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations, keys from 0 to 10<sup>9</sup>, values from 0 to 10<sup>9</sup>.</p>',
    '<p>One line per <code>get</code> (<code>NONE</code> if there is none).</p>',
    sol_hashmap,
    samples=["8\nput 1 1\nput 2 2\nget 1\nget 3\nput 2 1\nget 2\nremove 2\nget 2\n"],
    edge=["1\nget 0\n", "3\nput 0 0\nremove 0\nget 0\n"],
    rand=lambda: gen_hashmap(random.randint(10, 60)), n_rand=6,
    large=lambda: gen_hashmap(20000, 10**9), viz='des-hashmap')


def sol_linear_probe(s):
    L = lines(s)
    m, q = map(int, L[0].split())
    table = [None] * m
    out = []
    for line in L[1:1 + q]:
        op, x = line.split()
        x = int(x)
        i, probes = x % m, 1
        while table[i] is not None and table[i] != x:
            i = (i + 1) % m
            probes += 1
            if probes > m:
                break
        if op == 'insert':
            if table[i] is None:
                table[i] = x
            out.append(f"{probes}")
        else:
            out.append(f"{'found' if probes <= m and table[i] == x else 'missing'} {min(probes, m)}")
    return '\n'.join(out)


def gen_probe(m, q, hi=50):
    ops, present = [], set()
    for _ in range(q):
        if len(present) < m - 1 and random.random() < 0.55:
            x = random.randint(0, hi)
            present.add(x)
            ops.append(f"insert {x}")
        else:
            ops.append(f"find {random.randint(0, hi)}")
    return f"{m} {len(ops)}\n" + '\n'.join(ops) + '\n'


add('des-c-linear-probe', 'Open addressing with linear probing', T, 'hash-map', 1300, ['design', 'hashing'],
    '<p>A hash table has <code>m</code> slots and stores numbers with h(x) = x mod m. A number goes into its home slot h(x); if that slot holds another number, try the next slot (wrapping round), and so on. No number is ever deleted.</p>'
    '<ul><li><code>insert x</code>: if x is already stored, nothing changes; otherwise store it in the first empty slot. Print the number of slots looked at (probes), including the last one.</li>'
    '<li><code>find x</code>: look from h(x) until x or an empty slot is met. Print <code>found p</code> or <code>missing p</code>, where p is the number of slots looked at (at most m).</li></ul>',
    '<p>The first line holds <code>m</code> and <code>q</code> (2 ≤ m ≤ 2·10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>), then q operations with 0 ≤ x ≤ 10<sup>9</sup>. The table never becomes full.</p>',
    '<p>One line per operation.</p>',
    sol_linear_probe,
    samples=["7 6\ninsert 10\ninsert 3\ninsert 17\nfind 17\nfind 24\ninsert 3\n"],
    edge=["2 2\nfind 5\ninsert 5\n", "3 3\ninsert 0\ninsert 3\nfind 6\n"],
    rand=lambda: gen_probe(random.randint(3, 12), random.randint(5, 30)), n_rand=6,
    large=lambda: gen_probe(30011, 20000, 10**9), viz='des-linear-probe')


def sol_randomized_set(s):
    L = lines(s)
    arr, pos, out = [], {}, []
    for line in L[1:1 + int(L[0])]:
        op, x = line.split()
        x = int(x)
        if op == 'insert':
            if x in pos:
                out.append('false')
            else:
                pos[x] = len(arr)
                arr.append(x)
                out.append('true')
        elif op == 'remove':
            if x not in pos:
                out.append('false')
            else:
                i = pos.pop(x)
                last = arr.pop()
                if i < len(arr):
                    arr[i] = last
                    pos[last] = i
                out.append('true')
        else:
            out.append(str(arr[x]) if 0 <= x < len(arr) else '-1')
    return '\n'.join(out)


def gen_rset(q, hi=8):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"insert {random.randint(1, hi)}")
        elif r < 0.75:
            ops.append(f"remove {random.randint(1, hi)}")
        else:
            ops.append(f"at {random.randint(0, hi // 2)}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


add('des-c-randomized-set', 'Insert, delete, pick at random in O(1)', T, 'hash-map', 1500, ['design', 'hash map', 'array'],
    '<p>A set that supports picking a uniformly random element in O(1) keeps its elements in an array plus a map from element to index. Build it exactly like this, so the array order is predictable:</p>'
    '<ul><li><code>insert x</code>: if x is new, append it to the array; print <code>true</code>, or <code>false</code> if it was present.</li>'
    '<li><code>remove x</code>: if present, move the <b>last</b> array element into x’s cell and shrink the array by one; print <code>true</code>/<code>false</code>.</li>'
    '<li><code>at i</code>: print the element in array cell i (0-based), or −1 if there is none. (A random pick would choose i at random.)</li></ul>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations with 0 ≤ x ≤ 10<sup>9</sup> and 0 ≤ i ≤ 2·10<sup>5</sup>.</p>',
    '<p>One line per operation.</p>',
    sol_randomized_set,
    samples=["7\ninsert 1\ninsert 2\ninsert 3\nremove 1\nat 0\nat 2\ninsert 2\n"],
    edge=["2\nremove 4\nat 0\n", "3\ninsert 5\nremove 5\nat 0\n"],
    rand=lambda: gen_rset(random.randint(10, 60)), n_rand=6,
    large=lambda: gen_rset(20000, 5000), viz='des-randomized-set')


def sol_two_sum_design(s):
    L = lines(s)
    cnt, out = Counter(), []
    for line in L[1:1 + int(L[0])]:
        op, x = line.split()
        x = int(x)
        if op == 'add':
            cnt[x] += 1
        else:
            ok = False
            for a in cnt:
                b = x - a
                if b in cnt and (b != a or cnt[a] > 1):
                    ok = True
                    break
            out.append('true' if ok else 'false')
    return '\n'.join(out) if out else 'NONE'


def brute_two_sum_design(s):
    L = lines(s)
    seen, out = [], []
    for line in L[1:1 + int(L[0])]:
        op, x = line.split()
        x = int(x)
        if op == 'add':
            seen.append(x)
        else:
            out.append('true' if any(seen[i] + seen[j] == x for i in range(len(seen)) for j in range(i + 1, len(seen))) else 'false')
    return '\n'.join(out) if out else 'NONE'


def gen_two_sum(adds, finds, hi=10):
    ops = [f"add {random.randint(-hi, hi)}" for _ in range(adds)] + [f"find {random.randint(-2 * hi, 2 * hi)}" for _ in range(finds)]
    random.shuffle(ops)
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


check(sol_two_sum_design, brute_two_sum_design, lambda: gen_two_sum(random.randint(0, 8), random.randint(1, 6)))

add('des-c-two-sum-design', 'Two sum as a class', T, 'hash-map', 1300, ['design', 'hash map'],
    '<p>Support <code>add x</code> (store one more copy of x) and <code>find v</code>: print <code>true</code> if two stored entries (two different copies, possibly equal numbers) add up to v, else <code>false</code>. Keep a count per number so <code>add</code> is O(1); <code>find</code> walks the distinct numbers.</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>4</sup>); then q operations with |x| ≤ 10<sup>9</sup> and |v| ≤ 2·10<sup>9</sup>. There are at most 300 <code>find</code> operations.</p>',
    '<p>One line per <code>find</code> (<code>NONE</code> if there is none).</p>',
    sol_two_sum_design,
    samples=["5\nadd 1\nadd 3\nadd 5\nfind 4\nfind 7\n"],
    edge=["2\nadd 2\nfind 4\n", "3\nadd 2\nadd 2\nfind 4\n"],
    rand=lambda: gen_two_sum(random.randint(5, 30), random.randint(3, 10)), n_rand=6,
    large=lambda: gen_two_sum(19700, 300, 10**9), viz='des-hashmap')


# ═══════════════════════════════ rate-limiters ═══════════════════════════════

def sol_hit_counter(s):
    L = lines(s)
    q, out = deque(), []
    for line in L[1:1 + int(L[0])]:
        op, t = line.split()
        t = int(t)
        if op == 'hit':
            q.append(t)
        else:
            while q and q[0] <= t - 300:
                q.popleft()
            out.append(str(len(q)))
    return '\n'.join(out) if out else 'NONE'


def brute_hit_counter(s):
    L = lines(s)
    hits, out = [], []
    for line in L[1:1 + int(L[0])]:
        op, t = line.split()
        t = int(t)
        if op == 'hit':
            hits.append(t)
        else:
            out.append(str(sum(1 for h in hits if t - 300 < h <= t)))
    return '\n'.join(out) if out else 'NONE'


def gen_hits(q, step=80):
    t, ops = 1, []
    for _ in range(q):
        t += random.randint(0, step)
        ops.append(f"{random.choice(['hit', 'hit', 'count'])} {t}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_hit_counter, brute_hit_counter, lambda: gen_hits(random.randint(1, 25), 150))

add('des-c-hit-counter', 'Hits in the last five minutes', T, 'rate-limiters', 1100, ['design', 'queue', 'sliding window'],
    '<p>Record hits and answer <code>count t</code>: how many hits happened in the last 300 seconds, that is at times in (t − 300, t]. Times never decrease.</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q lines <code>hit t</code> or <code>count t</code>, 1 ≤ t ≤ 10<sup>9</sup>, never decreasing.</p>',
    '<p>One line per <code>count</code> (<code>NONE</code> if there is none).</p>',
    sol_hit_counter,
    samples=["6\nhit 1\nhit 2\nhit 3\ncount 4\nhit 300\ncount 301\n"],
    edge=["1\ncount 5\n", "3\nhit 1\nhit 1\ncount 300\n"],
    rand=lambda: gen_hits(random.randint(10, 60), 120), n_rand=6,
    large=lambda: gen_hits(20000, 10), viz='des-hit-counter')


def sol_sliding_limiter(s):
    L = lines(s)
    k, w, q = map(int, L[0].split())
    logs = defaultdict(deque)
    out = []
    for line in L[1:1 + q]:
        u, t = line.split()
        t = int(t)
        d = logs[u]
        while d and d[0] <= t - w:
            d.popleft()
        if len(d) < k:
            d.append(t)
            out.append('true')
        else:
            out.append('false')
    return '\n'.join(out)


def brute_sliding_limiter(s):
    L = lines(s)
    k, w, q = map(int, L[0].split())
    allowed = defaultdict(list)
    out = []
    for line in L[1:1 + q]:
        u, t = line.split()
        t = int(t)
        if sum(1 for x in allowed[u] if x > t - w) < k:
            allowed[u].append(t)
            out.append('true')
        else:
            out.append('false')
    return '\n'.join(out)


def gen_limiter(q, users='ab', step=3, k=None, w=None):
    k = k or random.randint(1, 3)
    w = w or random.randint(1, 8)
    t, ops = 0, []
    for _ in range(q):
        t += random.randint(0, step)
        ops.append(f"{random.choice(users)} {t}")
    return f"{k} {w} {q}\n" + '\n'.join(ops) + '\n'


check(sol_sliding_limiter, brute_sliding_limiter, lambda: gen_limiter(random.randint(1, 25)))

add('des-c-sliding-limiter', 'Rate limiter: a sliding log', T, 'rate-limiters', 1400, ['design', 'queue', 'hash map', 'sliding window'],
    '<p>Each user may make at most <code>k</code> requests in any window of <code>w</code> seconds. For each request <code>user t</code>, print <code>true</code> if it is allowed, that is if fewer than k of that user’s <b>allowed</b> requests have times in (t − w, t]; otherwise print <code>false</code> (a refused request does not count). Times never decrease.</p>',
    '<p>The first line holds <code>k</code>, <code>w</code> and <code>q</code> (1 ≤ k ≤ 1000, 1 ≤ w ≤ 10<sup>9</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>); then q lines <code>user t</code>: a user name of 1 to 10 letters and 0 ≤ t ≤ 10<sup>9</sup>.</p>',
    '<p>One line per request.</p>',
    sol_sliding_limiter,
    samples=["2 10 5\nann 1\nann 2\nann 3\nbob 3\nann 11\n"],
    edge=["1 1 3\na 5\na 5\na 6\n", "3 100 1\nx 0\n"],
    rand=lambda: gen_limiter(random.randint(10, 60), 'abc'), n_rand=6,
    large=lambda: gen_limiter(20000, [word(3, 6, 'abcdefgh') for _ in range(200)], 2, 5, 40), viz='des-sliding-limiter')


def sol_token_bucket(s):
    L = lines(s)
    C, r, q = map(int, L[0].split())
    tokens, last = C, 0
    out = []
    for line in L[1:1 + q]:
        t, c = map(int, line.split())
        tokens = min(C, tokens + (t - last) * r)
        last = t
        if tokens >= c:
            tokens -= c
            out.append('true')
        else:
            out.append('false')
    return '\n'.join(out)


def gen_bucket(q, C=None, r=None, step=3):
    C = C or random.randint(1, 10)
    r = r or random.randint(1, 3)
    t, ops = 0, []
    for _ in range(q):
        t += random.randint(0, step)
        ops.append(f"{t} {random.randint(1, C)}")
    return f"{C} {r} {q}\n" + '\n'.join(ops) + '\n'


add('des-c-token-bucket', 'Rate limiter: a token bucket', T, 'rate-limiters', 1500, ['design', 'simulation', 'math'],
    '<p>A bucket holds at most <code>C</code> tokens and starts full at time 0. It gains <code>r</code> tokens per second (never above C). A request at time t costing c tokens is allowed if the bucket then holds at least c tokens, which it spends; otherwise it is refused and spends nothing. Print <code>true</code> or <code>false</code> for each request. Compute the refill only when a request arrives.</p>',
    '<p>The first line holds <code>C</code>, <code>r</code> and <code>q</code> (1 ≤ C, r ≤ 10<sup>9</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>); then q lines <code>t c</code> with times never decreasing, 0 ≤ t ≤ 10<sup>9</sup>, 1 ≤ c ≤ C.</p>',
    '<p>One line per request.</p>',
    sol_token_bucket,
    samples=["5 1 6\n0 3\n0 3\n2 3\n2 1\n9 5\n9 1\n"],
    edge=["1 1 2\n0 1\n0 1\n", "1000000000 1000000000 2\n1000000000 1000000000\n1000000000 1\n"],
    rand=lambda: gen_bucket(random.randint(10, 50)), n_rand=6,
    large=lambda: gen_bucket(20000, 10**6, 1000, 5), viz='des-token-bucket')


def sol_time_map(s):
    L = lines(s)
    store = defaultdict(lambda: ([], []))
    out = []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'set':
            ts, vs = store[p[1]]
            ts.append(int(p[3]))
            vs.append(p[2])
        else:
            ts, vs = store.get(p[1], ([], []))
            i = bisect.bisect_right(ts, int(p[2])) - 1
            out.append(vs[i] if i >= 0 else '-')
    return '\n'.join(out) if out else 'NONE'


def brute_time_map(s):
    L = lines(s)
    sets, out = [], []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'set':
            sets.append((p[1], int(p[3]), p[2]))
        else:
            c = [(t, v) for k, t, v in sets if k == p[1] and t <= int(p[2])]
            out.append(max(c)[1] if c else '-')
    return '\n'.join(out) if out else 'NONE'


def gen_time_map(q, keys='ab', step=3):
    t, ops = 0, []
    for _ in range(q):
        if random.random() < 0.5:
            t += random.randint(1, step)
            ops.append(f"set {random.choice(keys)} {word(1, 4, 'xyz')} {t}")
        else:
            ops.append(f"get {random.choice(keys)} {random.randint(0, t + 2)}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_time_map, brute_time_map, lambda: gen_time_map(random.randint(1, 25)))

add('des-c-time-map', 'A time-based key-value store', T, 'rate-limiters', 1400, ['design', 'hash map', 'binary search'],
    '<p>Support <code>set key value t</code> and <code>get key t</code>: print the value that key was set to at the largest time ≤ t, or <code>-</code> if there is none. The times of all <code>set</code> operations strictly increase.</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations. Keys and values are 1 to 10 lowercase letters; 0 ≤ t ≤ 10<sup>9</sup>.</p>',
    '<p>One line per <code>get</code> (<code>NONE</code> if there is none).</p>',
    sol_time_map,
    samples=["5\nset foo bar 1\nget foo 1\nget foo 3\nset foo bar2 4\nget foo 4\n"],
    edge=["1\nget a 5\n", "2\nset a x 5\nget a 4\n"],
    rand=lambda: gen_time_map(random.randint(10, 60), 'abc'), n_rand=6,
    large=lambda: gen_time_map(20000, [word(2, 5) for _ in range(100)], 50), viz='des-time-map')


def sol_snapshot(s):
    L = lines(s)
    n, q = map(int, L[0].split())
    hist = [[(-1, 0)] for _ in range(n)]
    snap = 0
    out = []
    for line in L[1:1 + q]:
        p = line.split()
        if p[0] == 'set':
            i, v = int(p[1]), int(p[2])
            if hist[i][-1][0] == snap:
                hist[i][-1] = (snap, v)
            else:
                hist[i].append((snap, v))
        elif p[0] == 'snap':
            out.append(str(snap))
            snap += 1
        else:
            i, sid = int(p[1]), int(p[2])
            h = hist[i]
            j = bisect.bisect_right(h, (sid, float('inf'))) - 1
            out.append(str(h[j][1]))
    return '\n'.join(out) if out else 'NONE'


def brute_snapshot(s):
    L = lines(s)
    n, q = map(int, L[0].split())
    cur, snaps, out = [0] * n, [], []
    for line in L[1:1 + q]:
        p = line.split()
        if p[0] == 'set':
            cur[int(p[1])] = int(p[2])
        elif p[0] == 'snap':
            out.append(str(len(snaps)))
            snaps.append(cur[:])
        else:
            out.append(str(snaps[int(p[2])][int(p[1])]))
    return '\n'.join(out) if out else 'NONE'


def gen_snapshot(n, q, vmax=9):
    ops, snaps = [], 0
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"set {random.randrange(n)} {random.randint(0, vmax)}")
        elif r < 0.7 or snaps == 0:
            ops.append('snap')
            snaps += 1
        else:
            ops.append(f"get {random.randrange(n)} {random.randrange(snaps)}")
    return f"{n} {q}\n" + '\n'.join(ops) + '\n'


check(sol_snapshot, brute_snapshot, lambda: gen_snapshot(random.randint(1, 4), random.randint(1, 25)))

add('des-c-snapshot', 'A snapshot array', T, 'rate-limiters', 1600, ['design', 'binary search', 'array'],
    '<p>An array of n zeros supports <code>set i v</code>, <code>snap</code> (take a snapshot; print its id, starting from 0) and <code>get i s</code> (print the value of cell i at snapshot s). Do not copy the array on each snapshot: keep, for each cell, the list of (snapshot id, value) changes and binary search it.</p>',
    '<p>The first line holds <code>n</code> and <code>q</code> (1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>); then q operations with 0 ≤ i &lt; n, 0 ≤ v ≤ 10<sup>9</sup>, and s an id already printed.</p>',
    '<p>One line per <code>snap</code> or <code>get</code>.</p>',
    sol_snapshot,
    samples=["3 4\nset 0 5\nsnap\nset 0 6\nget 0 0\n"],
    edge=["1 2\nsnap\nget 0 0\n", "2 5\nsnap\nsnap\nset 1 4\nsnap\nget 1 1\n"],
    rand=lambda: gen_snapshot(random.randint(1, 6), random.randint(10, 60)), n_rand=6,
    large=lambda: gen_snapshot(5000, 20000, 10**9), viz='des-snapshot')


# ═══════════════════════════════ feeds-leaderboards ═══════════════════════════════

def sol_twitter(s):
    L = lines(s)
    tweets = defaultdict(list)       # user -> [(time, id)]
    follows = defaultdict(set)
    time, out = 0, []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'post':
            time += 1
            tweets[int(p[1])].append((time, int(p[2])))
        elif p[0] == 'follow':
            a, b = int(p[1]), int(p[2])
            if a != b:
                follows[a].add(b)
        elif p[0] == 'unfollow':
            follows[int(p[1])].discard(int(p[2]))
        else:
            u = int(p[1])
            heap = []
            for v in follows[u] | {u}:
                if tweets[v]:
                    j = len(tweets[v]) - 1
                    heap.append((-tweets[v][j][0], v, j))
            heapq.heapify(heap)
            feed = []
            while heap and len(feed) < 10:
                _, v, j = heapq.heappop(heap)
                feed.append(tweets[v][j][1])
                if j:
                    heapq.heappush(heap, (-tweets[v][j - 1][0], v, j - 1))
            out.append(fmt(feed) if feed else '-')
    return '\n'.join(out) if out else 'NONE'


def brute_twitter(s):
    L = lines(s)
    allt, follows, out = [], defaultdict(set), []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'post':
            allt.append((int(p[1]), int(p[2])))
        elif p[0] == 'follow':
            if p[1] != p[2]:
                follows[int(p[1])].add(int(p[2]))
        elif p[0] == 'unfollow':
            follows[int(p[1])].discard(int(p[2]))
        else:
            u = int(p[1])
            feed = [tid for (v, tid) in reversed(allt) if v == u or v in follows[u]][:10]
            out.append(fmt(feed) if feed else '-')
    return '\n'.join(out) if out else 'NONE'


def gen_twitter(q, users=4):
    ops, tid = [], 0
    for _ in range(q):
        r = random.random()
        a, b = random.randint(1, users), random.randint(1, users)
        if r < 0.4:
            tid += 1
            ops.append(f"post {a} {tid}")
        elif r < 0.6:
            ops.append(f"follow {a} {b}")
        elif r < 0.7:
            ops.append(f"unfollow {a} {b}")
        else:
            ops.append(f"feed {a}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_twitter, brute_twitter, lambda: gen_twitter(random.randint(1, 40)))

add('des-c-twitter', 'A news feed', T, 'feeds-leaderboards', 1700, ['design', 'heap', 'hash map', 'merge'],
    '<p>Users post messages, follow and unfollow each other. <code>feed u</code> prints the ids of the 10 most recent posts by u or by anyone u follows, newest first (or <code>-</code> if there are none). Merge the users’ post lists with a heap instead of sorting everything.</p>'
    '<ul><li><code>post u id</code>, <code>follow a b</code>, <code>unfollow a b</code> (following yourself does nothing; your own posts are always in your feed).</li></ul>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>4</sup>); then q operations. Users are 1 to 500; post ids are distinct, 1 to 10<sup>9</sup>.</p>',
    '<p>One line per <code>feed</code> (<code>NONE</code> if there is none).</p>',
    sol_twitter,
    samples=["7\npost 1 5\nfeed 1\nfollow 1 2\npost 2 6\nfeed 1\nunfollow 1 2\nfeed 1\n"],
    edge=["1\nfeed 3\n", "3\nfollow 1 1\npost 1 7\nfeed 1\n"],
    rand=lambda: gen_twitter(random.randint(15, 60)), n_rand=6,
    large=lambda: gen_twitter(20000, 500), viz='des-twitter')


def sol_leaderboard(s):
    L = lines(s)
    score, out = Counter(), []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'add':
            score[int(p[1])] += int(p[2])
        elif p[0] == 'reset':
            score.pop(int(p[1]), None)
        else:
            k = int(p[1])
            out.append(str(sum(heapq.nlargest(k, score.values()))))
    return '\n'.join(out) if out else 'NONE'


def gen_leader(q, players=6, tops=None):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.6:
            ops.append(f"add {random.randint(1, players)} {random.randint(1, 100)}")
        elif r < 0.75:
            ops.append(f"reset {random.randint(1, players)}")
        else:
            ops.append(f"top {random.randint(1, players)}")
    return f"{q}\n" + '\n'.join(ops) + '\n'


add('des-c-leaderboard', 'A leaderboard', T, 'feeds-leaderboards', 1400, ['design', 'heap', 'hash map', 'sorting'],
    '<p>Support <code>add p s</code> (player p gains s points; a new player starts at 0), <code>reset p</code> (remove p) and <code>top k</code>: print the sum of the k highest scores (all of them if fewer than k players).</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>4</sup>); then q operations, 1 ≤ p ≤ 10<sup>4</sup>, 1 ≤ s ≤ 100, 1 ≤ k ≤ 10<sup>4</sup>. There are at most 2000 <code>top</code> operations.</p>',
    '<p>One line per <code>top</code> (<code>NONE</code> if there is none).</p>',
    sol_leaderboard,
    samples=["8\nadd 1 73\nadd 2 56\nadd 3 39\nadd 4 51\nadd 5 4\ntop 1\nreset 1\ntop 2\n"],
    edge=["1\ntop 3\n", "3\nadd 1 5\nreset 1\ntop 1\n"],
    rand=lambda: gen_leader(random.randint(10, 60)), n_rand=6,
    large=lambda: gen_leader(20000, 3000), viz='des-leaderboard')


def sol_stock(s):
    L = lines(s)
    price = {}
    latest = 0
    hi, lo = [], []
    out = []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'update':
            t, x = int(p[1]), int(p[2])
            price[t] = x
            latest = max(latest, t)
            heapq.heappush(hi, (-x, t))
            heapq.heappush(lo, (x, t))
        elif p[0] == 'current':
            out.append(str(price[latest]))
        elif p[0] == 'max':
            while price[hi[0][1]] != -hi[0][0]:
                heapq.heappop(hi)
            out.append(str(-hi[0][0]))
        else:
            while price[lo[0][1]] != lo[0][0]:
                heapq.heappop(lo)
            out.append(str(lo[0][0]))
    return '\n'.join(out) if out else 'NONE'


def brute_stock(s):
    L = lines(s)
    price, out = {}, []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'update':
            price[int(p[1])] = int(p[2])
        elif p[0] == 'current':
            out.append(str(price[max(price)]))
        elif p[0] == 'max':
            out.append(str(max(price.values())))
        else:
            out.append(str(min(price.values())))
    return '\n'.join(out) if out else 'NONE'


def gen_stock(q, tmax=6, pmax=20):
    ops = [f"update {random.randint(1, tmax)} {random.randint(1, pmax)}"]
    for _ in range(q - 1):
        if random.random() < 0.5:
            ops.append(f"update {random.randint(1, tmax)} {random.randint(1, pmax)}")
        else:
            ops.append(random.choice(['current', 'max', 'min']))
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_stock, brute_stock, lambda: gen_stock(random.randint(1, 30)))

add('des-c-stock', 'Stock prices with corrections', T, 'feeds-leaderboards', 1600, ['design', 'heap', 'hash map', 'lazy deletion'],
    '<p>Price records arrive as <code>update t x</code>: the price at time t is x. Records can come out of order, and a later record for the same t <b>corrects</b> the earlier one. Support <code>current</code> (the price at the latest time seen), <code>max</code> and <code>min</code> (over the current prices of all times). Use heaps with lazy deletion: skip a heap top whose price is no longer the price of its time.</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>); then q operations, the first an update; 1 ≤ t, x ≤ 10<sup>9</sup>.</p>',
    '<p>One line per query (<code>NONE</code> if there is none).</p>',
    sol_stock,
    samples=["7\nupdate 1 10\nupdate 2 5\ncurrent\nmax\nupdate 1 3\nmax\nmin\n"],
    edge=["2\nupdate 5 5\nmin\n", "3\nupdate 4 1\nupdate 2 9\ncurrent\n"],
    rand=lambda: gen_stock(random.randint(10, 60), 10, 30), n_rand=6,
    large=lambda: gen_stock(20000, 3000, 10**9), viz='des-stock')


def sol_autocomplete(s):
    L = lines(s)
    n = int(L[0])
    prods = sorted(L[1:1 + n])
    w = L[1 + n].strip()
    out = []
    for i in range(1, len(w) + 1):
        pre = w[:i]
        j = bisect.bisect_left(prods, pre)
        res = [p for p in prods[j:j + 3] if p.startswith(pre)]
        out.append(' '.join(res) if res else '-')
    return '\n'.join(out)


def brute_autocomplete(s):
    L = lines(s)
    n = int(L[0])
    prods = L[1:1 + n]
    w = L[1 + n].strip()
    out = []
    for i in range(1, len(w) + 1):
        res = sorted(p for p in prods if p.startswith(w[:i]))[:3]
        out.append(' '.join(res) if res else '-')
    return '\n'.join(out)


def gen_auto(n, alpha='abc', lo=1, hi=5, wl=5):
    prods = [word(lo, hi, alpha) for _ in range(n)]
    return f"{n}\n" + '\n'.join(prods) + f"\n{word(1, wl, alpha)}\n"


check(sol_autocomplete, brute_autocomplete, lambda: gen_auto(random.randint(1, 10)))

add('des-c-autocomplete', 'Search suggestions', T, 'feeds-leaderboards', 1500, ['design', 'sorting', 'binary search', 'strings'],
    '<p>Given a list of product names and a search word typed one letter at a time, after each letter print up to three product names that start with the typed prefix, in alphabetical order (or <code>-</code>). Sort once, then binary search each prefix.</p>',
    '<p>The first line holds <code>n</code> (1 ≤ n ≤ 2·10<sup>4</sup>); then n names (1 to 20 lowercase letters, total at most 2·10<sup>5</sup>, names may repeat); then the search word (1 to 1000 lowercase letters).</p>',
    '<p>One line per letter of the search word.</p>',
    sol_autocomplete,
    samples=["5\nmobile\nmouse\nmoneypot\nmonitor\nmousepad\nmouse\n"],
    edge=["1\nhavana\ntatiana\n", "2\nab\nab\nab\n"],
    rand=lambda: gen_auto(random.randint(5, 30)), n_rand=6,
    large=lambda: gen_auto(12000, 'abcd', 1, 10, 600), viz='des-autocomplete')


def sol_top_words(s):
    L = lines(s)
    cnt, out = Counter(), []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'add':
            cnt[p[1]] += 1
        else:
            k = int(p[1])
            best = heapq.nsmallest(k, cnt.items(), key=lambda kv: (-kv[1], kv[0]))
            out.append(' '.join(w for w, _ in best) if best else '-')
    return '\n'.join(out) if out else 'NONE'


def brute_top_words(s):
    L = lines(s)
    cnt, out = Counter(), []
    for line in L[1:1 + int(L[0])]:
        p = line.split()
        if p[0] == 'add':
            cnt[p[1]] += 1
        else:
            best = sorted(cnt, key=lambda w: (-cnt[w], w))[:int(p[1])]
            out.append(' '.join(best) if best else '-')
    return '\n'.join(out) if out else 'NONE'


def gen_top_words(q, vocab=None, kmax=4):
    vocab = vocab or [word(1, 3, 'abc') for _ in range(6)]
    ops = [f"add {random.choice(vocab)}" if random.random() < 0.7 else f"top {random.randint(1, kmax)}" for _ in range(q)]
    return f"{q}\n" + '\n'.join(ops) + '\n'


check(sol_top_words, brute_top_words, lambda: gen_top_words(random.randint(1, 30)))

add('des-c-top-words', 'Trending words', T, 'feeds-leaderboards', 1600, ['design', 'heap', 'hash map'],
    '<p>Words stream in with <code>add w</code>. <code>top k</code> prints the k most frequent words so far, most frequent first, ties in alphabetical order (fewer if fewer distinct words; <code>-</code> if none). Count in a hash map; answer a query with a heap of size k.</p>',
    '<p>The first line holds <code>q</code> (1 ≤ q ≤ 2·10<sup>4</sup>); then q operations. Words are 1 to 10 lowercase letters, with at most 2000 distinct words; 1 ≤ k ≤ 10; at most 1000 <code>top</code> operations.</p>',
    '<p>One line per <code>top</code> (<code>NONE</code> if there is none).</p>',
    sol_top_words,
    samples=["7\nadd the\nadd day\nadd is\nadd the\ntop 2\nadd is\ntop 3\n"],
    edge=["1\ntop 1\n", "2\nadd b\ntop 5\n"],
    rand=lambda: gen_top_words(random.randint(10, 60)), n_rand=6,
    large=lambda: gen_top_words(20000, [word(2, 8, string.ascii_lowercase) for _ in range(2000)], 10), viz='des-top-words')
