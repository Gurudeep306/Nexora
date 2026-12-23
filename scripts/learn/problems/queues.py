"""Queues and deques — judged problems (docs/dsa/PLAN.md, chapter 3.3).

Every expected output comes from the reference `sol_*` below. Where the fast
reference is not obviously right, it is checked against a brute force on
small random inputs before any test is written.
"""
import random
from collections import deque, Counter
from lib import *  # noqa: F401,F403

T = 'queues'


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        a, b = fast(s), brute(s)
        assert a == b, (s, a, b)


def arr_of(s):
    v = s.split()
    n = int(v[0])
    return [int(x) for x in v[1:1 + n]]


def rand_arr(n, lo=1, hi=10**9, extra=''):
    return arr_input([random.randint(lo, hi) for _ in range(n)], extra_after=extra)


# ═══════════════════════════════ fifo ═══════════════════════════════

def sol_ops(s):
    L = s.strip().split('\n')
    q, out = deque(), []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'enqueue':
            q.append(int(p[1]))
        elif p[0] == 'dequeue':
            out.append(str(q.popleft()) if q else 'EMPTY')
        elif p[0] == 'front':
            out.append(str(q[0]) if q else 'EMPTY')
        else:
            out.append(str(len(q)))
    return '\n'.join(out)


def gen_ops(q):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"enqueue {random.randint(-10**9, 10**9)}")
        elif r < 0.75:
            ops.append('dequeue')
        elif r < 0.9:
            ops.append('front')
        else:
            ops.append('size')
    ops.append('size')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('que-c-ops', 'Queue operations', T, 'fifo', 800, ['queue', 'simulation'],
    '<p>Start with an empty queue and carry out <code>q</code> operations:</p>'
    '<ul><li><code>enqueue x</code>: add x at the back.</li>'
    '<li><code>dequeue</code>: remove the front value and print it, or print <code>EMPTY</code>.</li>'
    '<li><code>front</code>: print the front value without removing it, or <code>EMPTY</code>.</li>'
    '<li><code>size</code>: print how many values are in the queue.</li></ul>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>). Each of the next q lines is one operation; |x| ≤ 10<sup>9</sup>. At least one operation prints.</p>',
    '<p>One line per <code>dequeue</code>, <code>front</code> or <code>size</code>.</p>',
    sol_ops,
    samples=["7\nenqueue 4\nenqueue 9\nfront\ndequeue\ndequeue\ndequeue\nsize\n"],
    edge=["1\ndequeue\n", "3\nenqueue -5\nfront\nsize\n"],
    rand=lambda: gen_ops(random.randint(1, 60)), n_rand=6,
    large=lambda: gen_ops(20000), viz='que-ops')


def sol_hot_potato(s):
    n, k = map(int, s.split()[:2])
    q = deque(range(1, n + 1))
    order = []
    while len(q) > 1:
        q.rotate(-(k - 1) % len(q))      # the first k-1 go to the back
        order.append(q.popleft())
    return fmt(order) + '\n' + str(q[0])


def brute_hot_potato(s):
    n, k = map(int, s.split()[:2])
    q = list(range(1, n + 1))
    order = []
    while len(q) > 1:
        for _ in range(k - 1):
            q.append(q.pop(0))
        order.append(q.pop(0))
    return fmt(order) + '\n' + str(q[0])


check(sol_hot_potato, brute_hot_potato, lambda: f"{random.randint(2, 9)} {random.randint(1, 12)}\n")

add('que-c-hot-potato', 'Pass the parcel', T, 'fifo', 1000, ['queue', 'simulation', 'josephus'],
    '<p>Children 1 to n sit in a circle, holding a queue order 1, 2, …, n. The parcel is passed: the child at the front passes it on and goes to the back of the queue, <code>k − 1</code> times. Then the child at the front is out. This repeats until one child is left.</p>'
    '<p>Print the order in which children leave, then the winner.</p>',
    '<p>One line: <code>n</code> and <code>k</code> (2 ≤ n ≤ 2000, 1 ≤ k ≤ 10<sup>9</sup>).</p>',
    '<p>Two lines: the n − 1 children in the order they leave, then the winner.</p>',
    sol_hot_potato,
    samples=["5 3\n", "4 1\n"],
    edge=["2 1\n", "2 2\n", "3 1000000000\n"],
    rand=lambda: f"{random.randint(2, 30)} {random.randint(1, 40)}\n", n_rand=7,
    large=lambda: "2000 1000000000\n", viz='que-hot-potato')


def sol_recent(s):
    v = ints(s)
    n = v[0]
    q, out = deque(), []
    for t in v[1:1 + n]:
        q.append(t)
        while q[0] < t - 3000:
            q.popleft()
        out.append(len(q))
    return fmt(out)


def brute_recent(s):
    v = ints(s)
    ts = v[1:1 + v[0]]
    return fmt([sum(1 for u in ts[:i + 1] if u >= t - 3000) for i, t in enumerate(ts)])


def gen_times(n, step=1500):
    t, out = 0, []
    for _ in range(n):
        t += random.randint(1, step)
        out.append(t)
    return arr_input(out)


check(sol_recent, brute_recent, lambda: gen_times(random.randint(1, 15)))

add('que-c-recent', 'Recent requests', T, 'fifo', 1000, ['queue', 'sliding window'],
    '<p>Requests arrive at strictly increasing times (in milliseconds). After each request at time t, print how many requests (including this one) arrived in the time range [t − 3000, t].</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n strictly increasing times from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_recent,
    samples=["4\n1 100 3001 3002\n"],
    edge=["1\n7\n", "3\n1 3001 6002\n", "3\n1 3000 3001\n"],
    rand=lambda: gen_times(random.randint(5, 60)), n_rand=7,
    large=lambda: gen_times(LARGE, 300), viz='que-recent')


def sol_first_unique(s):
    x = s.strip()
    cnt, q, out = Counter(), deque(), []
    for c in x:
        cnt[c] += 1
        q.append(c)
        while q and cnt[q[0]] > 1:
            q.popleft()
        out.append(q[0] if q else '#')
    return ''.join(out)


def brute_first_unique(s):
    x = s.strip()
    out = []
    for i in range(len(x)):
        pre = x[:i + 1]
        c = Counter(pre)
        out.append(next((ch for ch in pre if c[ch] == 1), '#'))
    return ''.join(out)


check(sol_first_unique, brute_first_unique, lambda: ''.join(random.choice('abcd') for _ in range(random.randint(1, 15))) + '\n')

add('que-c-first-unique', 'First unique letter in a stream', T, 'fifo', 1200, ['queue', 'hash map', 'stream'],
    '<p>Letters arrive one at a time. After each letter, print the first letter of the stream so far that has appeared exactly once, or <code>#</code> if there is none.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>One line with one character per letter of the input.</p>',
    sol_first_unique,
    samples=["aabc\n", "zz\n"],
    edge=["a\n", "abcabc\n", "abacabad\n"],
    rand=lambda: ''.join(random.choice('abcde') for _ in range(random.randint(5, 60))) + '\n', n_rand=7,
    large=lambda: ''.join(random.choice('abcdefghijklmnopqrstuvwxyz') for _ in range(LARGE)) + '\n', viz='que-first-unique')


# ═══════════════════════════════ circular-buffer ═══════════════════════════════

def sol_circular(s):
    L = s.strip().split('\n')
    k, _q = map(int, L[0].split())
    buf, head, size, out = [0] * k, 0, 0, []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'enqueue':
            if size == k:
                out.append('FULL')
            else:
                buf[(head + size) % k] = int(p[1])
                size += 1
        elif p[0] == 'dequeue':
            if size == 0:
                out.append('EMPTY')
            else:
                out.append(str(buf[head]))
                head = (head + 1) % k
                size -= 1
        elif p[0] == 'front':
            out.append(str(buf[head]) if size else 'EMPTY')
        else:  # rear
            out.append(str(buf[(head + size - 1) % k]) if size else 'EMPTY')
    return '\n'.join(out) if out else 'NONE'


def brute_circular(s):
    L = s.strip().split('\n')
    k, _q = map(int, L[0].split())
    q, out = [], []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'enqueue':
            if len(q) == k:
                out.append('FULL')
            else:
                q.append(int(p[1]))
        elif p[0] == 'dequeue':
            out.append(str(q.pop(0)) if q else 'EMPTY')
        elif p[0] == 'front':
            out.append(str(q[0]) if q else 'EMPTY')
        else:
            out.append(str(q[-1]) if q else 'EMPTY')
    return '\n'.join(out) if out else 'NONE'


def gen_circular(k, q, lo=-99, hi=99):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.5:
            ops.append(f"enqueue {random.randint(lo, hi)}")
        elif r < 0.75:
            ops.append('dequeue')
        else:
            ops.append(random.choice(['front', 'rear']))
    return f"{k} {q}\n" + '\n'.join(ops) + '\n'


check(sol_circular, brute_circular, lambda: gen_circular(random.randint(1, 5), random.randint(1, 30)))

add('que-c-circular', 'A circular queue', T, 'circular-buffer', 1100, ['queue', 'circular buffer', 'design'],
    '<p>Build a queue of fixed capacity <code>k</code> on an array, reusing cells in a circle:</p>'
    '<ul><li><code>enqueue x</code>: add at the back, or print <code>FULL</code> if k values are stored.</li>'
    '<li><code>dequeue</code>: remove and print the front, or <code>EMPTY</code>.</li>'
    '<li><code>front</code> / <code>rear</code>: print the first / last value, or <code>EMPTY</code>.</li></ul>'
    '<p>Print <code>NONE</code> if nothing was printed. Every operation must be O(1).</p>',
    '<p>The first line contains <code>k</code> and <code>q</code> (1 ≤ k, q ≤ 2·10<sup>5</sup>), then q operations; |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One line per message.</p>',
    sol_circular,
    samples=["3 8\nenqueue 1\nenqueue 2\nenqueue 3\nenqueue 4\nrear\ndequeue\nenqueue 4\nrear\n"],
    edge=["1 3\nenqueue 5\nenqueue 6\nfront\n", "2 1\ndequeue\n", "1 1\nenqueue 3\n"],
    rand=lambda: gen_circular(random.randint(1, 8), random.randint(5, 60)), n_rand=6,
    large=lambda: gen_circular(1000, 20000, -10**9, 10**9), viz='que-circular')


def sol_moving_avg(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    q, tot, out = deque(), 0, []
    for x in a:
        q.append(x)
        tot += x
        if len(q) > k:
            tot -= q.popleft()
        # floor of the average, printed exactly as a fraction would be: use integer division toward −∞
        out.append(f"{tot // len(q)}")
    return fmt(out)


def brute_moving_avg(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    out = []
    for i in range(n):
        w = a[max(0, i - k + 1):i + 1]
        out.append(sum(w) // len(w))
    return fmt(out)


def gen_mavg(n, k, lo=-1000, hi=1000):
    return f"{n} {k}\n{fmt(random.randint(lo, hi) for _ in range(n))}\n"


check(sol_moving_avg, brute_moving_avg, lambda: gen_mavg(random.randint(1, 12), random.randint(1, 5)))

add('que-c-moving-avg', 'Moving average', T, 'circular-buffer', 1000, ['queue', 'sliding window'],
    '<p>Numbers arrive one by one. After each one, print the average of the last <code>k</code> numbers (or of all numbers so far, if fewer than k have arrived), rounded <b>down</b> to an integer (toward −∞).</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ n, k ≤ 2·10<sup>5</sup>). The second line holds n integers from −10<sup>9</sup> to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_moving_avg,
    samples=["5 3\n1 10 3 5 -4\n"],
    edge=["1 1\n-7\n", "3 5\n1 2 4\n", "4 1\n-1 -2 3 4\n"],
    rand=lambda: gen_mavg(random.randint(5, 50), random.randint(1, 8)), n_rand=7,
    large=lambda: gen_mavg(LARGE, 1000, -10**9, 10**9), viz='que-circular')


def sol_circ_deque(s):
    L = s.strip().split('\n')
    k, _q = map(int, L[0].split())
    buf, head, size, out = [0] * k, 0, 0, []
    for line in L[1:]:
        p = line.split()
        op = p[0]
        if op in ('pushFront', 'pushBack'):
            if size == k:
                out.append('FULL')
                continue
            x = int(p[1])
            if op == 'pushFront':
                head = (head - 1) % k
                buf[head] = x
            else:
                buf[(head + size) % k] = x
            size += 1
        elif size == 0:
            out.append('EMPTY')
        elif op == 'popFront':
            out.append(str(buf[head]))
            head = (head + 1) % k
            size -= 1
        elif op == 'popBack':
            out.append(str(buf[(head + size - 1) % k]))
            size -= 1
        elif op == 'front':
            out.append(str(buf[head]))
        else:
            out.append(str(buf[(head + size - 1) % k]))
    return '\n'.join(out) if out else 'NONE'


def brute_circ_deque(s):
    L = s.strip().split('\n')
    k, _q = map(int, L[0].split())
    d, out = [], []
    for line in L[1:]:
        p = line.split()
        op = p[0]
        if op in ('pushFront', 'pushBack'):
            if len(d) == k:
                out.append('FULL')
            elif op == 'pushFront':
                d.insert(0, int(p[1]))
            else:
                d.append(int(p[1]))
        elif not d:
            out.append('EMPTY')
        elif op == 'popFront':
            out.append(str(d.pop(0)))
        elif op == 'popBack':
            out.append(str(d.pop()))
        elif op == 'front':
            out.append(str(d[0]))
        else:
            out.append(str(d[-1]))
    return '\n'.join(out) if out else 'NONE'


def gen_cdeque(k, q, lo=-99, hi=99):
    ops = []
    for _ in range(q):
        if random.random() < 0.5:
            ops.append(f"{random.choice(['pushFront', 'pushBack'])} {random.randint(lo, hi)}")
        else:
            ops.append(random.choice(['popFront', 'popBack', 'front', 'back']))
    return f"{k} {q}\n" + '\n'.join(ops) + '\n'


check(sol_circ_deque, brute_circ_deque, lambda: gen_cdeque(random.randint(1, 5), random.randint(1, 30)))

add('que-c-circular-deque', 'A circular deque', T, 'deque', 1300, ['deque', 'circular buffer', 'design'],
    '<p>Build a deque of fixed capacity <code>k</code> on a circular array:</p>'
    '<ul><li><code>pushFront x</code>, <code>pushBack x</code>: add at that end, or print <code>FULL</code>.</li>'
    '<li><code>popFront</code>, <code>popBack</code>: remove and print the value at that end.</li>'
    '<li><code>front</code>, <code>back</code>: print the value at that end.</li></ul>'
    '<p>Pops and reads print <code>EMPTY</code> on an empty deque. Print <code>NONE</code> if nothing was printed.</p>',
    '<p>The first line contains <code>k</code> and <code>q</code> (1 ≤ k, q ≤ 2·10<sup>5</sup>), then q operations; |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One line per message.</p>',
    sol_circ_deque,
    samples=["3 7\npushBack 1\npushBack 2\npushFront 3\npushFront 4\nback\npopBack\nfront\n"],
    edge=["1 4\npushFront 1\npushBack 2\npopBack\npopFront\n", "2 1\nfront\n"],
    rand=lambda: gen_cdeque(random.randint(1, 8), random.randint(5, 60)), n_rand=7,
    large=lambda: gen_cdeque(1000, 20000, -10**9, 10**9), viz='que-deque')


# ═══════════════════════════════ queue-from-stacks ═══════════════════════════════

def sol_two_stacks(s):
    return sol_ops(s)


add('que-c-from-stacks', 'A queue from two stacks', T, 'queue-from-stacks', 1100, ['queue', 'stack', 'design', 'amortised'],
    '<p>Implement a queue using <b>only two stacks</b> (push, pop, top, empty). Support <code>enqueue x</code>, <code>dequeue</code> (print the front, or <code>EMPTY</code>), <code>front</code> (print it, or <code>EMPTY</code>) and <code>size</code>. Every operation must be O(1) amortised.</p>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations; |x| ≤ 10<sup>9</sup>. At least one operation prints.</p>',
    '<p>One line per <code>dequeue</code>, <code>front</code> or <code>size</code>.</p>',
    sol_two_stacks,
    samples=["8\nenqueue 1\nenqueue 2\nfront\ndequeue\nenqueue 3\ndequeue\ndequeue\nsize\n"],
    edge=["2\nfront\nsize\n"],
    rand=lambda: gen_ops(random.randint(5, 60)), n_rand=7,
    large=lambda: gen_ops(20000), viz='que-two-stacks')


def sol_stack_from_queue(s):
    L = s.strip().split('\n')
    st, out = [], []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'push':
            st.append(int(p[1]))
        elif p[0] == 'pop':
            out.append(str(st.pop()) if st else 'EMPTY')
        elif p[0] == 'top':
            out.append(str(st[-1]) if st else 'EMPTY')
        else:
            out.append(str(len(st)))
    return '\n'.join(out)


def gen_stack_ops(q):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"push {random.randint(-10**9, 10**9)}")
        elif r < 0.75:
            ops.append('pop')
        elif r < 0.9:
            ops.append('top')
        else:
            ops.append('size')
    ops.append('size')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('que-c-stack-from-queue', 'A stack from one queue', T, 'queue-from-stacks', 1200, ['queue', 'stack', 'design'],
    '<p>Implement a stack using <b>only one queue</b> (enqueue, dequeue, front, size). Support <code>push x</code>, <code>pop</code> (print the top, or <code>EMPTY</code>), <code>top</code> (print it, or <code>EMPTY</code>) and <code>size</code>.</p>'
    '<p>Hint: after each push, rotate the queue so the new value comes to the front. Tests keep the stack below 2000 values, so O(n) per push is fast enough.</p>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations; |x| ≤ 10<sup>9</sup>. At least one operation prints. The stack never holds more than 2000 values.</p>',
    '<p>One line per <code>pop</code>, <code>top</code> or <code>size</code>.</p>',
    sol_stack_from_queue,
    samples=["7\npush 1\npush 2\ntop\npop\ntop\npop\npop\n"],
    edge=["1\ntop\n"],
    rand=lambda: gen_stack_ops(random.randint(5, 60)), n_rand=7,
    large=lambda: gen_stack_ops(20000), viz='que-stack-from-queue')


def sol_reverse_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    return fmt(a[:k][::-1] + a[k:])


add('que-c-reverse-k', 'Reverse the first k of a queue', T, 'queue-from-stacks', 1000, ['queue', 'stack'],
    '<p>A queue holds n values, front first. Reverse the order of its first <code>k</code> values and leave the rest as they are. Use a stack and the queue’s own operations; print the queue front to back.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds the n values (|value| ≤ 10<sup>9</sup>).</p>',
    '<p>n integers.</p>',
    sol_reverse_k,
    samples=["5 3\n1 2 3 4 5\n"],
    edge=["1 1\n9\n", "4 4\n1 2 3 4\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(1, n)}\n{fmt(random.randint(-99, 99) for _ in range(n))}\n")(random.randint(1, 40)), n_rand=7,
    large=lambda: f"{LARGE} {LARGE // 2}\n{fmt(random.randint(-10**9, 10**9) for _ in range(LARGE))}\n", viz='que-reverse-k')


def sol_interleave(s):
    a = arr_of(s)
    n = len(a)
    h = n // 2
    out = []
    for i in range(h):
        out += [a[i], a[h + i]]
    return fmt(out)


add('que-c-interleave', 'Interleave the two halves', T, 'queue-from-stacks', 1100, ['queue'],
    '<p>A queue holds an even number of values. Interleave its first half with its second half: a<sub>1</sub>, b<sub>1</sub>, a<sub>2</sub>, b<sub>2</sub>, … where a is the first half and b the second. Print the result front to back.</p>',
    '<p>The first line contains <code>n</code> (2 ≤ n ≤ 2·10<sup>5</sup>, even). The second line holds the n values (|value| ≤ 10<sup>9</sup>).</p>',
    '<p>n integers.</p>',
    sol_interleave,
    samples=["6\n11 12 13 14 15 16\n"],
    edge=["2\n1 2\n"],
    rand=lambda: rand_arr(2 * random.randint(1, 20), -99, 99), n_rand=7,
    large=lambda: rand_arr(LARGE, -10**9, 10**9), viz='que-ops')


# ═══════════════════════════════ deque ═══════════════════════════════

def sol_palindrome(s):
    x = [c.lower() for c in s.strip() if c.isalnum()]
    d = deque(x)
    while len(d) > 1:
        if d.popleft() != d.pop():
            return 'NO'
    return 'YES'


def gen_pal(n):
    half = ''.join(random.choice('abA b,1') for _ in range(n))
    if random.random() < 0.5:
        return half + half[::-1] + '\n'
    return half + ''.join(random.choice('ab') for _ in range(random.randint(0, 3))) + '\n'


add('que-c-palindrome', 'Palindrome with a deque', T, 'deque', 900, ['deque', 'strings', 'two pointers'],
    '<p>Ignoring case and every character that is not a letter or digit, does the line read the same forwards and backwards? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>One line of 1 to 2·10<sup>5</sup> printable characters.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    sol_palindrome,
    samples=["A man, a plan, a canal: Panama\n", "race a car\n"],
    edge=[",.\n", "a\n", "0P\n"],
    rand=lambda: gen_pal(random.randint(1, 20)), n_rand=7,
    large=lambda: (lambda h: h + h[::-1] + '\n')(''.join(random.choice('abc') for _ in range(LARGE))), viz='que-deque')


def sol_reveal(s):
    a = sorted(arr_of(s))
    n = len(a)
    idx = deque(range(n))
    res = [0] * n
    for x in a:
        res[idx.popleft()] = x
        if idx:
            idx.append(idx.popleft())
    return fmt(res)


def brute_reveal(s):
    from itertools import permutations
    a = arr_of(s)
    for p in permutations(a):
        d = deque(p)
        out = []
        while d:
            out.append(d.popleft())
            if d:
                d.append(d.popleft())
        if out == sorted(a):
            return fmt(p)


check(sol_reveal, brute_reveal, lambda: arr_input(random.sample(range(1, 30), random.randint(1, 6))), 100)

add('que-c-reveal', 'Reveal the cards in order', T, 'deque', 1400, ['queue', 'simulation'],
    '<p>A deck of distinct cards is revealed like this: show the top card and remove it; then move the next top card to the bottom; repeat until the deck is empty. Arrange the deck so the cards are revealed in increasing order. Print the deck from top to bottom.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n distinct integers from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers: the deck, top first.</p>',
    sol_reveal,
    samples=["7\n17 13 11 2 3 5 7\n"],
    edge=["1\n5\n", "2\n2 1\n"],
    rand=lambda: arr_input(random.sample(range(1, 200), random.randint(2, 40))), n_rand=7,
    large=lambda: arr_input(random.sample(range(1, 10**9), LARGE)), viz='que-reveal')


# ═══════════════════════════════ sliding-window-max ═══════════════════════════════

def window_max(a, k):
    d, out = deque(), []
    for i, x in enumerate(a):
        while d and a[d[-1]] <= x:
            d.pop()
        d.append(i)
        if d[0] <= i - k:
            d.popleft()
        if i >= k - 1:
            out.append(a[d[0]])
    return out


def sol_window_max(s):
    v = ints(s)
    n, k = v[0], v[1]
    return fmt(window_max(v[2:2 + n], k))


def brute_window_max(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    return fmt([max(a[i:i + k]) for i in range(n - k + 1)])


def gen_nk(n, lo=-9, hi=9):
    return f"{n} {random.randint(1, n)}\n{fmt(random.randint(lo, hi) for _ in range(n))}\n"


check(sol_window_max, brute_window_max, lambda: gen_nk(random.randint(1, 12)))

add('que-c-window-max', 'Sliding window maximum', T, 'sliding-window-max', 1500, ['deque', 'monotonic queue', 'sliding window'],
    '<p>A window of size <code>k</code> slides over the array one step at a time. Print the maximum of every window.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers (|value| ≤ 10<sup>9</sup>).</p>',
    '<p>n − k + 1 integers.</p>',
    sol_window_max,
    samples=["8 3\n1 3 -1 -3 5 3 6 7\n"],
    edge=["1 1\n5\n", "4 4\n1 2 3 4\n", "5 1\n5 4 3 2 1\n", "5 2\n7 7 7 7 7\n"],
    rand=lambda: gen_nk(random.randint(5, 50), -50, 50), n_rand=6,
    large=lambda: f"{LARGE} 1000\n{fmt(random.randint(-10**9, 10**9) for _ in range(LARGE))}\n", viz='que-window-max')


def sol_first_negative(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    q, out = deque(), []
    for i, x in enumerate(a):
        if x < 0:
            q.append(i)
        if q and q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(a[q[0]] if q else 0)
    return fmt(out)


def brute_first_negative(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    return fmt([next((x for x in a[i:i + k] if x < 0), 0) for i in range(n - k + 1)])


check(sol_first_negative, brute_first_negative, lambda: gen_nk(random.randint(1, 12)))

add('que-c-first-negative', 'First negative in every window', T, 'sliding-window-max', 1100, ['queue', 'sliding window'],
    '<p>For every window of size <code>k</code>, print its first negative number, or 0 if it has none.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers (|value| ≤ 10<sup>9</sup>).</p>',
    '<p>n − k + 1 integers.</p>',
    sol_first_negative,
    samples=["8 3\n12 -1 -7 8 -15 30 16 28\n"],
    edge=["1 1\n5\n", "3 2\n-1 -2 -3\n"],
    rand=lambda: gen_nk(random.randint(5, 50), -50, 50), n_rand=7,
    large=lambda: f"{LARGE} 500\n{fmt(random.randint(-10**9, 10**9) for _ in range(LARGE))}\n", viz='que-first-negative')


def sol_window_spread(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    mx = window_max(a, k)
    mn = [-x for x in window_max([-x for x in a], k)]
    return str(sum(x - y for x, y in zip(mx, mn)))


def brute_window_spread(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    return str(sum(max(a[i:i + k]) - min(a[i:i + k]) for i in range(n - k + 1)))


check(sol_window_spread, brute_window_spread, lambda: gen_nk(random.randint(1, 12)))

add('que-c-window-spread', 'Spread of every window', T, 'sliding-window-max', 1600, ['deque', 'monotonic queue', 'sliding window'],
    '<p>For every window of size <code>k</code>, take its maximum minus its minimum. Print the sum over all windows.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers (|value| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer (it may need 64 bits).</p>',
    sol_window_spread,
    samples=["5 3\n1 3 2 6 4\n"],
    edge=["1 1\n5\n", "3 3\n-1000000000 0 1000000000\n"],
    rand=lambda: gen_nk(random.randint(5, 50), -50, 50), n_rand=7,
    large=lambda: f"{LARGE} 700\n{fmt(random.randint(-10**9, 10**9) for _ in range(LARGE))}\n", viz='que-window-max')


# ═══════════════════════════════ monotonic-queue ═══════════════════════════════

def sol_shortest_sum(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    P = [0]
    for x in a:
        P.append(P[-1] + x)
    d, best = deque(), n + 1
    for j in range(n + 1):
        while d and P[j] - P[d[0]] >= k:
            best = min(best, j - d.popleft())
        while d and P[d[-1]] >= P[j]:
            d.pop()
        d.append(j)
    return str(best if best <= n else -1)


def brute_shortest_sum(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    best = -1
    for i in range(n):
        t = 0
        for j in range(i, n):
            t += a[j]
            if t >= k:
                if best == -1 or j - i + 1 < best:
                    best = j - i + 1
                break
    # the break above is wrong for negatives; do it fully
    best = -1
    for i in range(n):
        t = 0
        for j in range(i, n):
            t += a[j]
            if t >= k and (best == -1 or j - i + 1 < best):
                best = j - i + 1
    return str(best)


check(sol_shortest_sum, brute_shortest_sum, lambda: f"{random.randint(1, 10)} {random.randint(1, 15)}\n" if False else (lambda n: f"{n} {random.randint(1, 15)}\n{fmt(random.randint(-6, 9) for _ in range(n))}\n")(random.randint(1, 10)))

add('que-c-shortest-sum', 'Shortest subarray with sum at least k', T, 'monotonic-queue', 1900, ['deque', 'monotonic queue', 'prefix sums'],
    '<p>The array may hold negative numbers. Find the length of the shortest non-empty contiguous subarray whose sum is at least <code>k</code>, or print −1 if there is none.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 10<sup>9</sup>). The second line holds n integers from −10<sup>5</sup> to 10<sup>5</sup>.</p>',
    '<p>One integer.</p>',
    sol_shortest_sum,
    samples=["3 3\n2 -1 2\n", "2 4\n1 2\n", "6 7\n2 7 -10 3 4 1\n"],
    edge=["1 1\n1\n", "1 5\n-5\n", "4 10\n10 -100 2 10\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(1, 40)}\n{fmt(random.randint(-15, 20) for _ in range(n))}\n")(random.randint(5, 50)), n_rand=7,
    large=lambda: f"{LARGE} 3000000\n{fmt(random.randint(-10**5, 10**5) for _ in range(LARGE))}\n", viz='que-shortest-sum')


def sol_limit(s):
    v = ints(s)
    n, lim = v[0], v[1]
    a = v[2:2 + n]
    mx, mn, lo, best = deque(), deque(), 0, 0
    for hi, x in enumerate(a):
        while mx and a[mx[-1]] <= x:
            mx.pop()
        mx.append(hi)
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mn.append(hi)
        while a[mx[0]] - a[mn[0]] > lim:
            lo += 1
            if mx[0] < lo:
                mx.popleft()
            if mn[0] < lo:
                mn.popleft()
        best = max(best, hi - lo + 1)
    return str(best)


def brute_limit(s):
    v = ints(s)
    n, lim = v[0], v[1]
    a = v[2:2 + n]
    best = 0
    for i in range(n):
        for j in range(i, n):
            if max(a[i:j + 1]) - min(a[i:j + 1]) <= lim:
                best = max(best, j - i + 1)
    return str(best)


check(sol_limit, brute_limit, lambda: (lambda n: f"{n} {random.randint(0, 5)}\n{fmt(random.randint(0, 9) for _ in range(n))}\n")(random.randint(1, 10)))

add('que-c-limit', 'Longest window with a small spread', T, 'monotonic-queue', 1700, ['deque', 'monotonic queue', 'sliding window'],
    '<p>Find the length of the longest contiguous subarray in which the largest value minus the smallest value is at most <code>limit</code>.</p>',
    '<p>The first line contains <code>n</code> and <code>limit</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ limit ≤ 10<sup>9</sup>). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>One integer.</p>',
    sol_limit,
    samples=["4 4\n8 2 4 7\n", "6 5\n10 1 2 4 7 2\n"],
    edge=["1 0\n5\n", "5 0\n3 3 3 3 3\n", "3 0\n1 2 3\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(0, 20)}\n{fmt(random.randint(1, 40) for _ in range(n))}\n")(random.randint(5, 50)), n_rand=7,
    large=lambda: f"{LARGE} 100000\n{fmt(random.randint(1, 10**6) for _ in range(LARGE))}\n", viz='que-limit')


def sol_count_limit(s):
    v = ints(s)
    n, lim = v[0], v[1]
    a = v[2:2 + n]
    mx, mn, lo, total = deque(), deque(), 0, 0
    for hi, x in enumerate(a):
        while mx and a[mx[-1]] <= x:
            mx.pop()
        mx.append(hi)
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mn.append(hi)
        while a[mx[0]] - a[mn[0]] > lim:
            lo += 1
            if mx[0] < lo:
                mx.popleft()
            if mn[0] < lo:
                mn.popleft()
        total += hi - lo + 1
    return str(total)


def brute_count_limit(s):
    v = ints(s)
    n, lim = v[0], v[1]
    a = v[2:2 + n]
    return str(sum(1 for i in range(n) for j in range(i, n) if max(a[i:j + 1]) - min(a[i:j + 1]) <= lim))


check(sol_count_limit, brute_count_limit, lambda: (lambda n: f"{n} {random.randint(0, 5)}\n{fmt(random.randint(0, 9) for _ in range(n))}\n")(random.randint(1, 10)))

add('que-c-count-limit', 'Count windows with a small spread', T, 'monotonic-queue', 1800, ['deque', 'monotonic queue', 'counting'],
    '<p>Count the contiguous subarrays in which the largest value minus the smallest value is at most <code>limit</code>.</p>',
    '<p>The first line contains <code>n</code> and <code>limit</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ limit ≤ 10<sup>9</sup>). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>One integer (it may need 64 bits).</p>',
    sol_count_limit,
    samples=["4 2\n5 4 2 4\n"],
    edge=["1 0\n5\n", "3 0\n1 1 1\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(0, 20)}\n{fmt(random.randint(1, 40) for _ in range(n))}\n")(random.randint(5, 50)), n_rand=7,
    large=lambda: f"{LARGE} 1000000\n{fmt(random.randint(1, 10**6) for _ in range(LARGE))}\n", viz='que-limit')


def sol_jump(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    best = [0] * n
    d = deque()
    for i in range(n):
        if d and d[0] < i - k:
            d.popleft()
        best[i] = a[i] + (best[d[0]] if d else 0)
        while d and best[d[-1]] <= best[i]:
            d.pop()
        d.append(i)
    return str(best[-1])


def brute_jump(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    best = [0] * n
    best[0] = a[0]
    for i in range(1, n):
        best[i] = a[i] + max(best[max(0, i - k):i])
    return str(best[-1])


check(sol_jump, brute_jump, lambda: gen_nk(random.randint(1, 12), -9, 9))

add('que-c-jump', 'Best score jumping at most k', T, 'monotonic-queue', 1700, ['deque', 'monotonic queue', 'dynamic programming'],
    '<p>You stand on cell 0 of an array and must reach cell n − 1. From cell i you may jump to any of cells i + 1 … i + k. Your score is the sum of the values of every cell you stand on (including the first and the last). Print the largest possible score.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from −10<sup>4</sup> to 10<sup>4</sup>.</p>',
    '<p>One integer.</p>',
    sol_jump,
    samples=["6 2\n1 -1 -2 4 -7 3\n", "6 3\n10 -5 -2 4 0 3\n"],
    edge=["1 1\n-5\n", "3 1\n-1 -2 -3\n"],
    rand=lambda: gen_nk(random.randint(5, 50), -30, 30), n_rand=7,
    large=lambda: f"{LARGE} 300\n{fmt(random.randint(-10**4, 10**4) for _ in range(LARGE))}\n", viz='que-jump')


# ═══════════════════════════════ queue-simulations ═══════════════════════════════

def sol_tickets(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    return str(sum(min(x, a[k]) if i <= k else min(x, a[k] - 1) for i, x in enumerate(a)))


def brute_tickets(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    q = deque((x, i) for i, x in enumerate(a))
    t = 0
    while True:
        x, i = q.popleft()
        t += 1
        if x - 1 == 0 and i == k:
            return str(t)
        if x - 1:
            q.append((x - 1, i))


check(sol_tickets, brute_tickets, lambda: (lambda n: f"{n} {random.randint(0, n - 1)}\n{fmt(random.randint(1, 6) for _ in range(n))}\n")(random.randint(1, 8)))

add('que-c-tickets', 'Time to buy tickets', T, 'queue-simulations', 1100, ['queue', 'simulation', 'math'],
    '<p>n people stand in a line; person i wants <code>t[i]</code> tickets. Each second, the person at the front buys one ticket. If they still want more, they go to the back of the line; otherwise they leave. How many seconds until person <code>k</code> (0-indexed) has all their tickets?</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k &lt; n). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>One integer (it may need 64 bits).</p>',
    sol_tickets,
    samples=["3 2\n2 3 2\n", "4 0\n5 1 1 1\n"],
    edge=["1 0\n7\n", "3 1\n1 1 1\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(0, n - 1)}\n{fmt(random.randint(1, 20) for _ in range(n))}\n")(random.randint(2, 40)), n_rand=7,
    large=lambda: f"{LARGE} {LARGE // 2}\n{fmt(random.randint(1, 10**9) for _ in range(LARGE))}\n", viz='que-tickets')


def sol_round_robin(s):
    v = ints(s)
    n, quantum = v[0], v[1]
    burst = v[2:2 + n]
    q = deque((i, b) for i, b in enumerate(burst))
    t, finish = 0, [0] * n
    while q:
        i, left = q.popleft()
        run = min(quantum, left)
        t += run
        if left > run:
            q.append((i, left - run))
        else:
            finish[i] = t
    return fmt(finish)


add('que-c-round-robin', 'Round-robin scheduling', T, 'queue-simulations', 1200, ['queue', 'simulation', 'operating systems'],
    '<p>n processes all arrive at time 0, in order 0 … n−1, with CPU bursts <code>b[i]</code>. The scheduler runs the process at the front of the ready queue for at most <code>q</code> time units; if it is not finished, it goes to the back of the queue. Print the time at which each process finishes.</p>',
    '<p>The first line contains <code>n</code> and <code>q</code> (1 ≤ n ≤ 2000, 1 ≤ q ≤ 1000). The second line holds n bursts from 1 to 1000.</p>',
    '<p>n integers.</p>',
    sol_round_robin,
    samples=["3 2\n5 3 1\n"],
    edge=["1 5\n3\n", "2 100\n5 4\n", "3 1\n2 2 2\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(1, 6)}\n{fmt(random.randint(1, 15) for _ in range(n))}\n")(random.randint(2, 20)), n_rand=7,
    large=lambda: f"2000 7\n{fmt(random.randint(1, 300) for _ in range(2000))}\n", viz='que-round-robin')


def sol_senate(s):
    x = s.strip()
    n = len(x)
    r = deque(i for i, c in enumerate(x) if c == 'R')
    d = deque(i for i, c in enumerate(x) if c == 'D')
    while r and d:
        a, b = r.popleft(), d.popleft()
        if a < b:
            r.append(a + n)
        else:
            d.append(b + n)
    return 'Radiant' if r else 'Dire'


def brute_senate(s):
    # play it out: each senator with rights bans the next opponent after them, going round
    x = list(s.strip())
    n = len(x)
    alive = [True] * n
    while True:
        for i in range(n):
            if not alive[i]:
                continue
            for d in range(1, n):
                j = (i + d) % n
                if alive[j] and x[j] != x[i]:
                    alive[j] = False
                    break
            else:
                return 'Radiant' if x[i] == 'R' else 'Dire'


check(sol_senate, brute_senate, lambda: ''.join(random.choice('RD') for _ in range(random.randint(1, 10))) + '\n')

add('que-c-senate', 'Two parties vote in turn', T, 'queue-simulations', 1500, ['queue', 'greedy', 'simulation'],
    '<p>Senators of two parties, R and D, sit in a row and act in rounds, left to right. On their turn, a senator who still has rights bans the rights of one senator of the other party (a banned senator skips every later turn). Rounds repeat until all senators who still have rights belong to one party, which wins. Everyone plays the best strategy: ban the next opponent who would act. Print <code>Radiant</code> if R wins, or <code>Dire</code> if D wins.</p>',
    '<p>One line of 1 to 2·10<sup>5</sup> characters, each R or D.</p>',
    '<p><code>Radiant</code> or <code>Dire</code>.</p>',
    sol_senate,
    samples=["RD\n", "RDD\n"],
    edge=["R\n", "D\n", "DDRRR\n"],
    rand=lambda: ''.join(random.choice('RD') for _ in range(random.randint(2, 40))) + '\n', n_rand=7,
    large=lambda: ''.join(random.choice('RD') for _ in range(LARGE)) + '\n', viz='que-senate')


def sol_rotting(s):
    L = s.strip().split('\n')
    r, c = map(int, L[0].split())
    g = [list(row) for row in L[1:1 + r]]
    q = deque()
    fresh = 0
    for i in range(r):
        for j in range(c):
            if g[i][j] == '2':
                q.append((i, j, 0))
            elif g[i][j] == '1':
                fresh += 1
    t = 0
    while q:
        i, j, d = q.popleft()
        t = max(t, d)
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + di, j + dj
            if 0 <= a < r and 0 <= b < c and g[a][b] == '1':
                g[a][b] = '2'
                fresh -= 1
                q.append((a, b, d + 1))
    return str(-1 if fresh else t)


def brute_rotting(s):
    L = s.strip().split('\n')
    r, c = map(int, L[0].split())
    g = [list(row) for row in L[1:1 + r]]
    t = 0
    while True:
        new = [row[:] for row in g]
        changed = False
        for i in range(r):
            for j in range(c):
                if g[i][j] == '1' and any(0 <= i + di < r and 0 <= j + dj < c and g[i + di][j + dj] == '2' for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    new[i][j] = '2'
                    changed = True
        if not changed:
            break
        g = new
        t += 1
    return str(-1 if any('1' in row for row in g) else t)


def gen_orange(r, c):
    return f"{r} {c}\n" + '\n'.join(''.join(random.choice('0111122') for _ in range(c)) for _ in range(r)) + '\n'


check(sol_rotting, brute_rotting, lambda: gen_orange(random.randint(1, 5), random.randint(1, 5)))

add('que-c-rotting', 'Rotting oranges', T, 'queue-simulations', 1400, ['queue', 'BFS', 'grid'],
    '<p>A grid holds empty cells (0), fresh oranges (1) and rotten oranges (2). Every minute, every fresh orange next to a rotten one (up, down, left, right) becomes rotten. How many minutes until no fresh orange is left? Print −1 if some orange never rots.</p>',
    '<p>The first line contains <code>r</code> and <code>c</code> (1 ≤ r, c and r·c ≤ 2·10<sup>5</sup>). Then r lines of c digits.</p>',
    '<p>One integer.</p>',
    sol_rotting,
    samples=["3 3\n211\n110\n011\n", "3 3\n211\n011\n101\n", "1 2\n02\n"],
    edge=["1 1\n0\n", "1 1\n1\n", "1 1\n2\n"],
    rand=lambda: gen_orange(random.randint(1, 10), random.randint(1, 10)), n_rand=7,
    large=lambda: "300 300\n" + '\n'.join(''.join('2' if (i, j) == (0, 0) else '1' for j in range(300)) for i in range(300)) + '\n', viz='que-rotting')


def sol_printer(s):
    v = ints(s)
    n, m = v[0], v[1]
    pr = v[2:2 + n]
    q = deque((p, i) for i, p in enumerate(pr))
    cnt = Counter(pr)
    t = 0
    while True:
        p, i = q.popleft()
        if any(cnt[x] for x in range(p + 1, 10)):
            q.append((p, i))
            continue
        t += 1
        cnt[p] -= 1
        if i == m:
            return str(t)


def brute_printer(s):
    v = ints(s)
    n, m = v[0], v[1]
    pr = v[2:2 + n]
    q = [(p, i) for i, p in enumerate(pr)]
    t = 0
    while True:
        p, i = q.pop(0)
        if any(x > p for x, _ in q):
            q.append((p, i))
            continue
        t += 1
        if i == m:
            return str(t)


check(sol_printer, brute_printer, lambda: (lambda n: f"{n} {random.randint(0, n - 1)}\n{fmt(random.randint(1, 9) for _ in range(n))}\n")(random.randint(1, 8)))

add('que-c-printer', 'Printer queue with priorities', T, 'queue-simulations', 1300, ['queue', 'simulation'],
    '<p>Print jobs wait in a queue, each with a priority from 1 to 9. The printer takes the job at the front. If any waiting job has a <b>higher</b> priority, the taken job goes to the back of the queue; otherwise it is printed (one minute). After how many minutes is job <code>m</code> (0-indexed in the starting queue) printed?</p>',
    '<p>The first line contains <code>n</code> and <code>m</code> (1 ≤ n ≤ 2000, 0 ≤ m &lt; n). The second line holds n priorities from 1 to 9.</p>',
    '<p>One integer.</p>',
    sol_printer,
    samples=["4 2\n1 2 3 4\n", "6 0\n1 1 9 1 1 1\n"],
    edge=["1 0\n5\n", "3 1\n2 2 2\n"],
    rand=lambda: (lambda n: f"{n} {random.randint(0, n - 1)}\n{fmt(random.randint(1, 9) for _ in range(n))}\n")(random.randint(2, 40)), n_rand=7,
    large=lambda: f"2000 1000\n{fmt(random.randint(1, 9) for _ in range(2000))}\n", viz='que-printer')


# ═══════════════════════════════ more problems ═══════════════════════════════

def sol_binary(s):
    n = int(s.split()[0])
    q, out = deque(['1']), []
    for _ in range(n):
        x = q.popleft()
        out.append(x)
        q.append(x + '0')
        q.append(x + '1')
    return fmt(out)


check(sol_binary, lambda s: fmt(bin(i)[2:] for i in range(1, int(s) + 1)), lambda: f"{random.randint(1, 200)}\n", 50)

add('que-c-binary', 'Binary numbers from 1 to n', T, 'fifo', 900, ['queue', 'BFS', 'strings'],
    '<p>Print the binary forms of 1, 2, …, n in order, without converting numbers to binary one by one: start a queue with <code>1</code>; each time you take a string x from the front, print it and add <code>x0</code> and <code>x1</code> at the back.</p>',
    '<p>One line: <code>n</code> (1 ≤ n ≤ 2·10<sup>4</sup>).</p>',
    '<p>n binary strings on one line, separated by spaces.</p>',
    sol_binary,
    samples=["5\n"],
    edge=["1\n", "2\n", "8\n"],
    rand=lambda: f"{random.randint(3, 500)}\n", n_rand=5,
    large=lambda: "20000\n", viz='que-binary')


def sol_tour(s):
    v = ints(s)
    n = v[0]
    gas, cost = v[1:1 + n], v[1 + n:1 + 2 * n]
    if sum(gas) < sum(cost):
        return '-1'
    start = tank = 0
    for i in range(n):
        tank += gas[i] - cost[i]
        if tank < 0:
            start, tank = i + 1, 0
    return str(start)


def brute_tour(s):
    v = ints(s)
    n = v[0]
    gas, cost = v[1:1 + n], v[1 + n:1 + 2 * n]
    for st in range(n):
        tank, ok = 0, True
        for k in range(n):
            i = (st + k) % n
            tank += gas[i] - cost[i]
            if tank < 0:
                ok = False
                break
        if ok:
            return str(st)
    return '-1'


def gen_tour(n, hi=9):
    return f"{n}\n{fmt(random.randint(0, hi) for _ in range(n))}\n{fmt(random.randint(0, hi) for _ in range(n))}\n"


check(sol_tour, brute_tour, lambda: gen_tour(random.randint(1, 8), 5), 600)

add('que-c-tour', 'Petrol pumps on a circle', T, 'circular-buffer', 1400, ['queue', 'greedy', 'circular'],
    '<p>n petrol pumps stand on a circular road. Pump i gives <code>gas[i]</code> litres, and driving from pump i to pump i + 1 (pump n − 1 to pump 0) burns <code>cost[i]</code> litres. A truck starts empty at some pump and drives round once, filling up at every pump, and the tank may never go below zero. Print the smallest starting pump that works, or −1.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds gas, the third cost; every value is from 0 to 10<sup>4</sup>.</p>',
    '<p>One integer.</p>',
    sol_tour,
    samples=["5\n1 2 3 4 5\n3 4 5 1 2\n", "3\n2 3 4\n3 4 3\n"],
    edge=["1\n0\n0\n", "1\n1\n2\n", "3\n1 1 1\n1 1 1\n"],
    rand=lambda: gen_tour(random.randint(3, 40)), n_rand=7,
    large=lambda: gen_tour(LARGE, 10**4), viz='que-tour')


def sol_deque_min(s):
    a = arr_of(s)
    d = deque([a[0]])
    for x in a[1:]:
        if x < d[0]:
            d.appendleft(x)
        else:
            d.append(x)
    return fmt(d)


def brute_deque_min(s):
    a = arr_of(s)
    best = None
    for mask in range(1 << (len(a) - 1)):
        d = deque([a[0]])
        for i, x in enumerate(a[1:]):
            if mask >> i & 1:
                d.appendleft(x)
            else:
                d.append(x)
        if best is None or list(d) < best:
            best = list(d)
    return fmt(best)


check(sol_deque_min, brute_deque_min, lambda: arr_input(random.sample(range(1, 9), random.randint(1, 8))), 300)

add('que-c-deque-min', 'Smallest order through a deque', T, 'deque', 1100, ['deque', 'greedy'],
    '<p>Distinct numbers arrive one by one. The first goes into an empty deque; each later one must be added either at the front or at the back. Print the lexicographically smallest sequence the deque can hold at the end.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n distinct integers from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers: the deque, front first.</p>',
    sol_deque_min,
    samples=["4\n3 1 2 4\n", "3\n3 2 1\n"],
    edge=["1\n7\n", "2\n1 2\n", "2\n2 1\n"],
    rand=lambda: arr_input(random.sample(range(1, 100), random.randint(3, 40))), n_rand=7,
    large=lambda: arr_input(random.sample(range(1, 10**9), LARGE)), viz='que-deque-min')


def sol_zero_one(s):
    L = s.split()
    r, c = int(L[0]), int(L[1])
    g = L[2:2 + r]
    INF = float('inf')
    dist = [[INF] * c for _ in range(r)]
    dist[0][0] = int(g[0][0] == '#')
    d = deque([(0, 0)])
    while d:
        i, j = d.popleft()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < r and 0 <= b < c:
                w = int(g[a][b] == '#')
                if dist[i][j] + w < dist[a][b]:
                    dist[a][b] = dist[i][j] + w
                    if w:
                        d.append((a, b))
                    else:
                        d.appendleft((a, b))
    return str(dist[r - 1][c - 1])


def brute_zero_one(s):
    import heapq
    L = s.split()
    r, c = int(L[0]), int(L[1])
    g = L[2:2 + r]
    dist = {(0, 0): int(g[0][0] == '#')}
    h = [(dist[(0, 0)], 0, 0)]
    while h:
        dd, i, j = heapq.heappop(h)
        if dd > dist[(i, j)]:
            continue
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < r and 0 <= b < c:
                nd = dd + (g[a][b] == '#')
                if nd < dist.get((a, b), 10**9):
                    dist[(a, b)] = nd
                    heapq.heappush(h, (nd, a, b))
    return str(dist[(r - 1, c - 1)])


def gen_walls(r, c, p=0.4):
    return f"{r} {c}\n" + '\n'.join(''.join('#' if random.random() < p else '.' for _ in range(c)) for _ in range(r)) + '\n'


check(sol_zero_one, brute_zero_one, lambda: gen_walls(random.randint(1, 6), random.randint(1, 6)))

add('que-c-zero-one', 'Fewest walls to break', T, 'deque', 1700, ['deque', '0-1 BFS', 'grid', 'shortest path'],
    '<p>A grid has open cells (<code>.</code>) and walls (<code>#</code>). You walk from the top-left cell to the bottom-right cell, moving up, down, left or right. Stepping onto a wall means breaking it. What is the smallest number of walls you must break (the start and end cells count if they are walls)?</p>',
    '<p>The first line contains <code>r</code> and <code>c</code> (1 ≤ r, c and r·c ≤ 2·10<sup>5</sup>). Then r lines of c characters.</p>',
    '<p>One integer.</p>',
    sol_zero_one,
    samples=["3 4\n.#..\n.##.\n...#\n", "2 2\n.#\n#.\n"],
    edge=["1 1\n.\n", "1 1\n#\n", "1 3\n###\n"],
    rand=lambda: gen_walls(random.randint(2, 12), random.randint(2, 12)), n_rand=7,
    large=lambda: gen_walls(400, 400, 0.45), viz='que-zero-one')


def sol_constrained(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dp = [0] * n
    d = deque()
    for i in range(n):
        if d and d[0] < i - k:
            d.popleft()
        dp[i] = a[i] + max(0, dp[d[0]] if d else 0)
        while d and dp[d[-1]] <= dp[i]:
            d.pop()
        d.append(i)
    return str(max(dp))


def brute_constrained(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    best = None
    for mask in range(1, 1 << n):
        idx = [i for i in range(n) if mask >> i & 1]
        if all(idx[t + 1] - idx[t] <= k for t in range(len(idx) - 1)):
            sm = sum(a[i] for i in idx)
            best = sm if best is None else max(best, sm)
    return str(best)


check(sol_constrained, brute_constrained, lambda: gen_nk(random.randint(1, 10), -9, 9))

add('que-c-constrained', 'Best sum with gaps of at most k', T, 'monotonic-queue', 1900, ['deque', 'monotonic queue', 'dynamic programming'],
    '<p>Choose a non-empty subsequence of the array such that any two neighbouring chosen indices are at most <code>k</code> apart. Print the largest possible sum.</p>',
    '<p>The first line contains <code>n</code> and <code>k</code> (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from −10<sup>4</sup> to 10<sup>4</sup>.</p>',
    '<p>One integer.</p>',
    sol_constrained,
    samples=["5 2\n10 2 -10 5 20\n", "3 1\n-1 -2 -3\n", "5 2\n10 -2 -10 -5 20\n"],
    edge=["1 1\n-4\n", "4 4\n1 2 3 4\n"],
    rand=lambda: gen_nk(random.randint(5, 50), -30, 30), n_rand=7,
    large=lambda: f"{LARGE} 400\n{fmt(random.randint(-10**4, 10**4) for _ in range(LARGE))}\n", viz='que-jump')
