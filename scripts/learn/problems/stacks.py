"""Stacks — judged problems (docs/dsa/PLAN.md, chapter 3.2).

Every expected output comes from the reference `sol_*` below. Where the fast
reference is not obviously right, it is checked against a brute force on
small random inputs before any test is written.
"""
import random
from lib import *  # noqa: F401,F403

T = 'stacks'
MOD = 10**9 + 7


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        a, b = fast(s), brute(s)
        assert a == b, (s, a, b)


def arr_of(s):
    v = s.split()
    n = int(v[0])
    return [int(x) for x in v[1:1 + n]]


# ═══════════════════════════════ lifo ═══════════════════════════════

def sol_ops(s):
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
        elif p[0] == 'size':
            out.append(str(len(st)))
    return '\n'.join(out)


def gen_ops(q, lo=-10**9, hi=10**9):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"push {random.randint(lo, hi)}")
        elif r < 0.75:
            ops.append('pop')
        elif r < 0.9:
            ops.append('top')
        else:
            ops.append('size')
    if not any(o != 'push' and not o.startswith('push') for o in ops):
        ops.append('size')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('stk-c-ops', 'Stack operations', T, 'lifo', 800, ['stack', 'simulation'],
    '<p>Start with an empty stack of integers and carry out <code>q</code> operations:</p>'
    '<ul><li><code>push x</code>: put x on top.</li>'
    '<li><code>pop</code>: remove the top and print it, or print <code>EMPTY</code> if the stack is empty.</li>'
    '<li><code>top</code>: print the top without removing it, or <code>EMPTY</code>.</li>'
    '<li><code>size</code>: print how many values are on the stack.</li></ul>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>). Each of the next q lines is one operation; |x| ≤ 10<sup>9</sup>. At least one operation prints something.</p>',
    '<p>One line per <code>pop</code>, <code>top</code> or <code>size</code>.</p>',
    sol_ops,
    samples=["7\npush 4\npush 9\ntop\npop\npop\npop\nsize\n"],
    edge=["1\npop\n", "3\npush -5\ntop\nsize\n", "4\npush 1\npush 1\npop\ntop\n"],
    rand=lambda: gen_ops(random.randint(1, 60)), n_rand=6,
    large=lambda: gen_ops(20000), viz='stk-ops')


def sol_backspace(s):
    a, b = s.strip().split('\n')[:2]

    def typed(x):
        st = []
        for c in x:
            if c == '#':
                if st:
                    st.pop()
            else:
                st.append(c)
        return ''.join(st)
    return 'YES' if typed(a) == typed(b) else 'NO'


def gen_bs(n):
    return ''.join(random.choice('ab#') for _ in range(n))


def gen_backspace():
    a = gen_bs(random.randint(1, 12))
    b = a if random.random() < 0.3 else gen_bs(random.randint(1, 12))
    return a + '\n' + b + '\n'


add('stk-c-backspace', 'Typing with backspace', T, 'lifo', 900, ['stack', 'strings'],
    '<p>Two lines were typed on a keyboard where <code>#</code> is the backspace key: it deletes the character before it, if there is one. Print <code>YES</code> if both lines end up as the same text, otherwise <code>NO</code>.</p>'
    '<p>Example: <code>ab#c</code> and <code>ad#c</code> both become <code>ac</code>.</p>',
    '<p>Two lines, each of 1 to 2·10<sup>5</sup> characters from lowercase letters and <code>#</code>.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    sol_backspace,
    samples=["ab#c\nad#c\n", "a#c\nb\n"],
    edge=["###\n#\n", "a##b\nb\n", "abc\nabc#\n"],
    rand=gen_backspace, n_rand=7,
    large=lambda: (lambda a: a + '\n' + a[::-1].replace('#', 'a')[:100] + '\n')(gen_bs(LARGE)), viz='stk-ops')


def sol_two_stacks(s):
    L = s.strip().split('\n')
    n, _q = map(int, L[0].split())
    a = [None] * n
    t1, t2 = -1, n
    out = []
    for line in L[1:]:
        p = line.split()
        k = int(p[1])
        if p[0] == 'push':
            x = int(p[2])
            if t1 + 1 == t2:
                out.append('FULL')
            elif k == 1:
                t1 += 1
                a[t1] = x
            else:
                t2 -= 1
                a[t2] = x
        else:
            if k == 1:
                if t1 < 0:
                    out.append('EMPTY')
                else:
                    out.append(str(a[t1]))
                    t1 -= 1
            else:
                if t2 >= n:
                    out.append('EMPTY')
                else:
                    out.append(str(a[t2]))
                    t2 += 1
    return '\n'.join(out) if out else 'NONE'


def gen_two(n, q):
    ops = []
    for _ in range(q):
        k = random.randint(1, 2)
        if random.random() < 0.6:
            ops.append(f"push {k} {random.randint(-1000, 1000)}")
        else:
            ops.append(f"pop {k}")
    return f"{n} {q}\n" + '\n'.join(ops) + '\n'


add('stk-c-two-stacks', 'Two stacks in one array', T, 'lifo', 1100, ['stack', 'array', 'design'],
    '<p>Keep two stacks in <b>one</b> array of size <code>n</code>: stack 1 grows from the left end, stack 2 from the right end. A push fails only when the array is completely full.</p>'
    '<ul><li><code>push k x</code>: push x onto stack k; if all n cells are used, print <code>FULL</code> and do nothing.</li>'
    '<li><code>pop k</code>: pop stack k and print the value, or print <code>EMPTY</code>.</li></ul>'
    '<p>If no operation printed anything, print <code>NONE</code>.</p>',
    '<p>The first line contains <code>n</code> and <code>q</code> (1 ≤ n, q ≤ 2·10<sup>5</sup>). Then q lines, k ∈ {1, 2}, |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One line per message, in order.</p>',
    sol_two_stacks,
    samples=["3 7\npush 1 5\npush 2 8\npush 2 9\npush 1 4\npop 2\npop 2\npop 2\n"],
    edge=["1 3\npush 2 7\npush 1 3\npop 1\n", "2 2\npush 1 1\npush 1 2\n", "5 1\npop 1\n"],
    rand=lambda: gen_two(random.randint(1, 8), random.randint(1, 40)), n_rand=6,
    large=lambda: gen_two(1000, 20000), viz='stk-two-stacks')


def sol_validate_seq(s):
    v = ints(s)
    n = v[0]
    pushed, popped = v[1:1 + n], v[1 + n:1 + 2 * n]
    st, j = [], 0
    for x in pushed:
        st.append(x)
        while st and j < n and st[-1] == popped[j]:
            st.pop()
            j += 1
    return 'YES' if j == n else 'NO'


def brute_validate_seq(s):
    v = ints(s)
    n = v[0]
    pushed, popped = v[1:1 + n], v[1 + n:1 + 2 * n]
    seen = set()

    def go(i, j, st):
        if j == n:
            return True
        key = (i, j)
        if key in seen:
            return False
        seen.add(key)
        if st and st[-1] == popped[j] and go(i, j + 1, st[:-1]):
            return True
        return i < n and go(i + 1, j, st + [pushed[i]])
    return 'YES' if go(0, 0, []) else 'NO'


def gen_seq(n):
    p = random.sample(range(1, 3 * n + 1), n)
    if random.random() < 0.5:   # a real pop order
        st, out, i = [], [], 0
        while len(out) < n:
            if i < n and (not st or random.random() < 0.5):
                st.append(p[i]); i += 1
            else:
                out.append(st.pop())
        q = out
    else:
        q = p[:]
        random.shuffle(q)
    return f"{n}\n{fmt(p)}\n{fmt(q)}\n"


check(sol_validate_seq, brute_validate_seq, lambda: gen_seq(random.randint(1, 7)))

add('stk-c-validate-seq', 'Could this pop order happen?', T, 'lifo', 1200, ['stack', 'simulation'],
    '<p>Distinct numbers are pushed onto an empty stack in the order given by <code>pushed</code>. Between pushes you may pop any number of times. Could the numbers come off the stack exactly in the order <code>popped</code>? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds <code>pushed</code>, the third <code>popped</code>: both are orders of the same n distinct integers (1 ≤ value ≤ 10<sup>9</sup>).</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    sol_validate_seq,
    samples=["5\n1 2 3 4 5\n4 5 3 2 1\n", "5\n1 2 3 4 5\n4 3 5 1 2\n"],
    edge=["1\n7\n7\n", "3\n1 2 3\n3 1 2\n", "3\n1 2 3\n1 2 3\n"],
    rand=lambda: gen_seq(random.randint(2, 30)), n_rand=7,
    large=lambda: (lambda n: f"{n}\n{fmt(range(1, n + 1))}\n{fmt(range(n, 0, -1))}\n")(LARGE), viz='stk-validate-seq')


# ═══════════════════════════════ brackets ═══════════════════════════════

PAIR = {')': '(', ']': '[', '}': '{'}


def sol_valid(s):
    st = []
    for c in s.strip():
        if c in '([{':
            st.append(c)
        elif not st or st.pop() != PAIR[c]:
            return 'NO'
    return 'NO' if st else 'YES'


def brute_valid(s):
    x = s.strip()
    while True:
        y = x.replace('()', '').replace('[]', '').replace('{}', '')
        if y == x:
            return 'YES' if not x else 'NO'
        x = y


def gen_brackets(n, alpha='()[]{}'):
    if random.random() < 0.5:   # build a balanced one, then maybe break it
        out, st = [], []
        while len(out) < n:
            if st and (random.random() < 0.5 or len(out) + len(st) >= n):
                out.append({'(': ')', '[': ']', '{': '}'}[st.pop()])
            else:
                c = random.choice([c for c in alpha if c in '([{'])
                st.append(c); out.append(c)
        while st:
            out.append({'(': ')', '[': ']', '{': '}'}[st.pop()])
        if random.random() < 0.4:
            i = random.randrange(len(out)); out[i] = random.choice(alpha)
        return ''.join(out) + '\n'
    return ''.join(random.choice(alpha) for _ in range(n)) + '\n'


check(sol_valid, brute_valid, lambda: gen_brackets(random.randint(1, 10)))

add('stk-c-valid', 'Balanced brackets', T, 'brackets', 800, ['stack', 'brackets'],
    '<p>A string holds only the characters <code>( ) [ ] { }</code>. It is <b>balanced</b> when every opening bracket is closed by the same kind of bracket, in the right order. Print <code>YES</code> if it is balanced, otherwise <code>NO</code>.</p>',
    '<p>One line: the string, 1 to 2·10<sup>5</sup> characters.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    sol_valid,
    samples=["{[()]}()\n", "([)]\n", "((\n"],
    edge=[")\n", "(\n", "[]{}()\n", "{[}]\n", "(((([]))))\n"],
    rand=lambda: gen_brackets(random.randint(2, 40)), n_rand=6,
    large=lambda: '(' * 50000 + ')' * 50000 + '\n', viz='stk-brackets')


def sol_min_add(s):
    open_, add_ = 0, 0
    for c in s.strip():
        if c == '(':
            open_ += 1
        elif open_:
            open_ -= 1
        else:
            add_ += 1
    return str(open_ + add_)


def brute_min_add(s):
    x = s.strip()
    while '()' in x:
        x = x.replace('()', '')
    return str(len(x))


check(sol_min_add, brute_min_add, lambda: gen_brackets(random.randint(1, 12), '()'))

add('stk-c-min-add', 'Fewest brackets to add', T, 'brackets', 1000, ['stack', 'brackets', 'greedy'],
    '<p>A string of <code>(</code> and <code>)</code> may be unbalanced. You may insert brackets anywhere. What is the smallest number of insertions that makes it balanced?</p>',
    '<p>One line: the string, 1 to 2·10<sup>5</sup> characters.</p>',
    '<p>One integer.</p>',
    sol_min_add,
    samples=["())\n", "(((\n", "()))((\n"],
    edge=["()\n", ")\n", ")(\n"],
    rand=lambda: gen_brackets(random.randint(1, 40), '()'), n_rand=7,
    large=lambda: ''.join(random.choice('()') for _ in range(LARGE)) + '\n', viz='stk-brackets')


def sol_longest_valid(s):
    x = s.strip()
    st = [-1]
    best = 0
    for i, c in enumerate(x):
        if c == '(':
            st.append(i)
        else:
            st.pop()
            if not st:
                st.append(i)
            else:
                best = max(best, i - st[-1])
    return str(best)


def brute_longest_valid(s):
    x = s.strip()
    best = 0
    for i in range(len(x)):
        bal = 0
        for j in range(i, len(x)):
            bal += 1 if x[j] == '(' else -1
            if bal < 0:
                break
            if bal == 0:
                best = max(best, j - i + 1)
    return str(best)


check(sol_longest_valid, brute_longest_valid, lambda: gen_brackets(random.randint(1, 14), '()'))

add('stk-c-longest-valid', 'Longest balanced stretch', T, 'brackets', 1500, ['stack', 'brackets'],
    '<p>A string of <code>(</code> and <code>)</code> is given. Find the length of its longest <b>contiguous</b> part that is balanced. Print 0 if there is none.</p>',
    '<p>One line: the string, 1 to 2·10<sup>5</sup> characters.</p>',
    '<p>One integer.</p>',
    sol_longest_valid,
    samples=[")()())\n", "(()\n", "()(())\n"],
    edge=["(\n", ")(\n", "((()))((\n", "()()()\n"],
    rand=lambda: gen_brackets(random.randint(1, 60), '()'), n_rand=7,
    large=lambda: ''.join(random.choice('()') for _ in range(LARGE)) + '\n', viz='stk-longest-valid')


def sol_score(s):
    st = [0]
    for c in s.strip():
        if c == '(':
            st.append(0)
        else:
            v = st.pop()
            st[-1] += max(2 * v, 1)
    return str(st[0])


def brute_score(s):
    x = s.strip()

    def sc(a, b):          # score of x[a:b], balanced
        res, bal, start = 0, 0, a
        for i in range(a, b):
            bal += 1 if x[i] == '(' else -1
            if bal == 0:
                res += 1 if i == start + 1 else 2 * sc(start + 1, i)
                start = i + 1
        return res
    return str(sc(0, len(x)))


def gen_balanced(n):
    out, st = [], 0
    while len(out) < 2 * n:
        if st and (random.random() < 0.5 or len(out) + st >= 2 * n):
            out.append(')'); st -= 1
        else:
            out.append('('); st += 1
    return ''.join(out) + '\n'


check(sol_score, brute_score, lambda: gen_balanced(random.randint(1, 7)))

add('stk-c-score', 'Score of brackets', T, 'brackets', 1300, ['stack', 'brackets'],
    '<p>A balanced string of round brackets is scored like this: <code>()</code> scores 1; <code>AB</code> scores A + B; <code>(A)</code> scores 2 × A. Print the score.</p>'
    '<p>Example: <code>(()(()))</code> = 2 × (1 + 2 × 1) = 6.</p>',
    '<p>One line: a balanced string of 2 to 60 characters (so the score fits in 64 bits).</p>',
    '<p>One integer.</p>',
    sol_score,
    samples=["()\n", "(())\n", "()()\n", "(()(()))\n"],
    edge=['(' * 30 + ')' * 30 + '\n', '()' * 30 + '\n'],
    rand=lambda: gen_balanced(random.randint(1, 30)), n_rand=8, viz='stk-brackets')


def sol_remove_invalid(s):
    x = list(s.strip())
    st, kill = [], set()
    for i, c in enumerate(x):
        if c == '(':
            st.append(i)
        elif c == ')':
            if st:
                st.pop()
            else:
                kill.add(i)
    kill |= set(st)
    out = ''.join(c for i, c in enumerate(x) if i not in kill)
    return out if out else 'EMPTY'


def gen_mixed(n):
    return ''.join(random.choice('()()ab') for _ in range(n)) + '\n'


add('stk-c-remove-invalid', 'Delete the brackets that do not match', T, 'brackets', 1300, ['stack', 'brackets', 'strings'],
    '<p>A string holds lowercase letters and round brackets. Match brackets the usual way: each <code>)</code> is matched with the nearest unmatched <code>(</code> before it. Delete every bracket that ends up unmatched and print what is left (print <code>EMPTY</code> if nothing is left).</p>'
    '<p>This deletes the fewest possible brackets to leave a balanced string.</p>',
    '<p>One line: the string, 1 to 2·10<sup>5</sup> characters.</p>',
    '<p>The string after the deletions.</p>',
    sol_remove_invalid,
    samples=["a)b(c)d\n", "))((\n", "(a(b(c)d)\n"],
    edge=["(\n", "abc\n", ")a(\n"],
    rand=lambda: gen_mixed(random.randint(1, 40)), n_rand=7,
    large=lambda: gen_mixed(LARGE), viz='stk-brackets')


# ═══════════════════════════════ expressions ═══════════════════════════════

def tdiv(a, b):
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b > 0) else -q


def apply(a, b, op):
    if op == '+':
        return a + b
    if op == '-':
        return a - b
    if op == '*':
        return a * b
    return tdiv(a, b)


def sol_postfix(s):
    st = []
    for tok in s.split()[1:]:
        if tok in '+-*/' and len(tok) == 1:
            b, a = st.pop(), st.pop()
            st.append(apply(a, b, tok))
        else:
            st.append(int(tok))
    return str(st[0])


def gen_expr_tree(n_ops, lo=1, hi=99, ops='+-*'):
    """A random expression as a tree: ('num', v) or (op, left, right)."""
    if n_ops == 0:
        return ('num', random.randint(lo, hi))
    k = random.randint(0, n_ops - 1)
    return (random.choice(ops), gen_expr_tree(k, lo, hi, ops), gen_expr_tree(n_ops - 1 - k, lo, hi, ops))


def ev(t):
    if t[0] == 'num':
        return t[1]
    return apply(ev(t[1]), ev(t[2]), t[0])


def safe_tree(n_ops, ops='+-*/'):
    """A tree whose divisions never divide by zero and whose values stay small."""
    while True:
        t = gen_expr_tree(n_ops, 1, 20, ops)
        try:
            v = ev_checked(t)
            if abs(v) < 10**15:
                return t
        except ZeroDivisionError:
            pass


def ev_checked(t):
    if t[0] == 'num':
        return t[1]
    a, b = ev_checked(t[1]), ev_checked(t[2])
    if t[0] == '/' and b == 0:
        raise ZeroDivisionError
    if abs(a) > 10**15 or abs(b) > 10**15:
        raise ZeroDivisionError
    return apply(a, b, t[0])


def postfix_of(t):
    if t[0] == 'num':
        return [str(t[1])]
    return postfix_of(t[1]) + postfix_of(t[2]) + [t[0]]


def prefix_of(t):
    if t[0] == 'num':
        return [str(t[1])]
    return [t[0]] + prefix_of(t[1]) + prefix_of(t[2])


def post_input(t):
    toks = postfix_of(t)
    return f"{len(toks)}\n{' '.join(toks)}\n"


add('stk-c-postfix', 'Evaluate postfix', T, 'expressions', 1000, ['stack', 'expressions'],
    '<p>Evaluate an expression written in <b>postfix</b> (reverse Polish) notation: each operator comes after its two operands, so <code>3 4 + 2 *</code> means (3 + 4) × 2 = 14.</p>'
    '<p>Operators are <code>+ - * /</code>. Division is integer division that rounds toward zero (−7 / 2 = −3). No division by zero happens, and every intermediate value fits in a signed 64-bit integer.</p>',
    '<p>The first line contains the number of tokens <code>m</code> (1 ≤ m ≤ 2·10<sup>5</sup>, odd). The second line holds the tokens: integers from −10<sup>9</sup> to 10<sup>9</sup> and the four operators.</p>',
    '<p>The value of the expression.</p>',
    sol_postfix,
    samples=["5\n3 4 + 2 *\n", "13\n10 6 9 3 + -11 * / * 17 + 5 +\n"],
    edge=["1\n-42\n", "3\n-7 2 /\n", "3\n7 -2 /\n", "5\n2 3 4 * -\n"],
    rand=lambda: post_input(safe_tree(random.randint(1, 12))), n_rand=7,
    large=lambda: (lambda k: f"{2 * k + 1}\n1 " + ' '.join(['1 +'] * k) + '\n')(20000), viz='stk-postfix')


def sol_prefix(s):
    st = []
    for tok in reversed(s.split()[1:]):
        if tok in '+-*/' and len(tok) == 1:
            a, b = st.pop(), st.pop()
            st.append(apply(a, b, tok))
        else:
            st.append(int(tok))
    return str(st[0])


def pre_input(t):
    toks = prefix_of(t)
    return f"{len(toks)}\n{' '.join(toks)}\n"


for _ in range(300):
    _t = safe_tree(random.randint(0, 8))
    assert sol_prefix(pre_input(_t)) == str(ev(_t)) == sol_postfix(post_input(_t))

add('stk-c-prefix', 'Evaluate prefix', T, 'expressions', 1100, ['stack', 'expressions'],
    '<p>Evaluate an expression in <b>prefix</b> (Polish) notation: each operator comes before its two operands, so <code>* + 3 4 2</code> means (3 + 4) × 2 = 14.</p>'
    '<p>Operators are <code>+ - * /</code>, division rounds toward zero, no division by zero happens, and every intermediate value fits in a signed 64-bit integer.</p>',
    '<p>The first line contains the number of tokens <code>m</code> (1 ≤ m ≤ 2·10<sup>5</sup>). The second line holds the tokens.</p>',
    '<p>The value of the expression.</p>',
    sol_prefix,
    samples=["5\n* + 3 4 2\n", "5\n- 10 / 9 4\n"],
    edge=["1\n5\n", "3\n/ -9 2\n"],
    rand=lambda: pre_input(safe_tree(random.randint(1, 12))), n_rand=7,
    large=lambda: (lambda k: f"{2 * k + 1}\n" + ' '.join(['+'] * k) + ' ' + ' '.join(['1'] * (k + 1)) + '\n')(20000), viz='stk-postfix')


PREC = {'+': 1, '-': 1, '*': 2, '/': 2, '^': 3}


def sol_to_postfix(s):
    out, ops = [], []
    for c in s.strip():
        if c.isalpha():
            out.append(c)
        elif c == '(':
            ops.append(c)
        elif c == ')':
            while ops[-1] != '(':
                out.append(ops.pop())
            ops.pop()
        else:
            while ops and ops[-1] != '(' and (PREC[ops[-1]] > PREC[c] or (PREC[ops[-1]] == PREC[c] and c != '^')):
                out.append(ops.pop())
            ops.append(c)
    while ops:
        out.append(ops.pop())
    return ''.join(out)


def infix_letters(t, parent=None, side=None):
    """Print a tree over letters with only the brackets precedence needs (plus some extra)."""
    if t[0] == 'num':
        return t[1]
    op = t[0]
    s = infix_letters(t[1], op, 'L') + op + infix_letters(t[2], op, 'R')
    need = False
    if parent:
        pp, p = PREC[parent], PREC[op]
        if p < pp:
            need = True
        elif p == pp:
            need = (side == 'R') if parent != '^' else (side == 'L')
    if need or random.random() < 0.15:
        s = '(' + s + ')'
    return s


def postfix_letters(t):
    if t[0] == 'num':
        return t[1]
    return postfix_letters(t[1]) + postfix_letters(t[2]) + t[0]


def gen_letter_tree(n_ops):
    if n_ops == 0:
        return ('num', random.choice('abcdefghij'))
    k = random.randint(0, n_ops - 1)
    return (random.choice('+-*/^'), gen_letter_tree(k), gen_letter_tree(n_ops - 1 - k))


for _ in range(400):
    _t = gen_letter_tree(random.randint(0, 9))
    assert sol_to_postfix(infix_letters(_t)) == postfix_letters(_t), (infix_letters(_t), postfix_letters(_t))

add('stk-c-to-postfix', 'Infix to postfix', T, 'expressions', 1400, ['stack', 'expressions', 'shunting-yard'],
    '<p>Convert an infix expression to postfix. Operands are single lowercase letters. Operators are <code>+ -</code> (lowest), <code>* /</code>, and <code>^</code> (highest). <code>+ - * /</code> group left to right (a−b−c is (a−b)−c); <code>^</code> groups right to left (a^b^c is a^(b^c)). Round brackets may appear.</p>'
    '<p>Example: <code>a+b*(c^d-e)^(f+g*h)-i</code> becomes <code>abcd^e-fgh*+^*+i-</code>.</p>',
    '<p>One line: a valid infix expression of 1 to 2·10<sup>5</sup> characters, with no spaces.</p>',
    '<p>The postfix expression, with no spaces.</p>',
    sol_to_postfix,
    samples=["a+b*c\n", "(a+b)*c\n", "a^b^c\n", "a+b*(c^d-e)^(f+g*h)-i\n"],
    edge=["a\n", "a-b-c\n", "((a))\n", "a/b*c\n"],
    rand=lambda: infix_letters(gen_letter_tree(random.randint(1, 15))) + '\n', n_rand=7,
    large=lambda: '+'.join('a*b' for _ in range(30000)) + '\n', viz='stk-shunting')


def calc(x):
    nums, ops = [], []

    def reduce_top():
        b, a = nums.pop(), nums.pop()
        nums.append(apply(a, b, ops.pop()))
    i = 0
    while i < len(x):
        c = x[i]
        if c == ' ':
            i += 1
            continue
        if c.isdigit():
            j = i
            while j < len(x) and x[j].isdigit():
                j += 1
            nums.append(int(x[i:j]))
            i = j
            continue
        if c == '(':
            ops.append(c)
        elif c == ')':
            while ops[-1] != '(':
                reduce_top()
            ops.pop()
        else:
            while ops and ops[-1] != '(' and PREC[ops[-1]] >= PREC[c]:
                reduce_top()
            ops.append(c)
        i += 1
    while ops:
        reduce_top()
    return nums[0]


def infix_nums(t, parent=None, side=None):
    if t[0] == 'num':
        return str(t[1])
    op = t[0]
    s = infix_nums(t[1], op, 'L') + random.choice(['', ' ']) + op + random.choice(['', ' ']) + infix_nums(t[2], op, 'R')
    need = False
    if parent:
        pp, p = PREC[parent], PREC[op]
        need = p < pp or (p == pp and side == 'R')
    if need or random.random() < 0.15:
        s = '(' + s + ')'
    return s


def sol_calc(s):
    return str(calc(s.strip('\n')))


for _ in range(400):
    _t = safe_tree(random.randint(0, 10))
    assert calc(infix_nums(_t)) == ev(_t)

add('stk-c-calc', 'A calculator with brackets', T, 'expressions', 1700, ['stack', 'expressions', 'parsing'],
    '<p>Evaluate an arithmetic expression with non-negative integers, <code>+ - * /</code>, round brackets and spaces. <code>*</code> and <code>/</code> come before <code>+</code> and <code>-</code>; operators of the same level go left to right. Division is integer division rounding toward zero.</p>'
    '<p>No division by zero happens, there is no unary minus, and every intermediate value fits in a signed 64-bit integer.</p>',
    '<p>One line: the expression, 1 to 2·10<sup>5</sup> characters. Numbers are at most 10<sup>9</sup>.</p>',
    '<p>The value.</p>',
    sol_calc,
    samples=["3+2*2\n", " 3/2 \n", "(1+(4+5+2)-3)+(6+8)\n", "2*(5-8)/4\n"],
    edge=["0\n", "1-1-1\n", "100/(3-1)*7\n", "((((7))))\n"],
    rand=lambda: infix_nums(safe_tree(random.randint(1, 14))) + '\n', n_rand=7,
    large=lambda: '+'.join(['(2*3-4/2)'] * 20000) + '\n', viz='stk-infix-eval')


# ═══════════════════════════════ monotonic-stack ═══════════════════════════════

def nge(a):
    res, st = [-1] * len(a), []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res


def sol_nge(s):
    return fmt(nge(arr_of(s)))


def brute_nge(s):
    a = arr_of(s)
    return fmt([next((a[j] for j in range(i + 1, len(a)) if a[j] > a[i]), -1) for i in range(len(a))])


def rand_arr(n, lo=1, hi=10**9):
    return arr_input([random.randint(lo, hi) for _ in range(n)])


check(sol_nge, brute_nge, lambda: rand_arr(random.randint(1, 10), 1, 6))

add('stk-c-nge', 'Next greater element', T, 'monotonic-stack', 1000, ['stack', 'monotonic stack'],
    '<p>For every element of an array, print the first element to its <b>right</b> that is strictly greater. Print −1 when there is none.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_nge,
    samples=["5\n4 5 2 25 7\n", "4\n13 7 6 12\n"],
    edge=["1\n5\n", "4\n3 3 3 3\n", "5\n5 4 3 2 1\n", "5\n1 2 3 4 5\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 1, 20), n_rand=6,
    large=lambda: rand_arr(LARGE), viz='stk-nge')


def sol_prev_smaller(s):
    a = arr_of(s)
    res, st = [], []
    for x in a:
        while st and st[-1] >= x:
            st.pop()
        res.append(st[-1] if st else -1)
        st.append(x)
    return fmt(res)


def brute_prev_smaller(s):
    a = arr_of(s)
    return fmt([next((a[j] for j in range(i - 1, -1, -1) if a[j] < a[i]), -1) for i in range(len(a))])


check(sol_prev_smaller, brute_prev_smaller, lambda: rand_arr(random.randint(1, 10), 1, 6))

add('stk-c-prev-smaller', 'Previous smaller element', T, 'monotonic-stack', 1000, ['stack', 'monotonic stack'],
    '<p>For every element, print the nearest element to its <b>left</b> that is strictly smaller. Print −1 when there is none.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_prev_smaller,
    samples=["6\n4 10 5 8 20 15\n"],
    edge=["1\n9\n", "3\n2 2 2\n", "4\n1 2 3 4\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 1, 20), n_rand=7,
    large=lambda: rand_arr(LARGE), viz='stk-prev-smaller')


def sol_nge_circular(s):
    a = arr_of(s)
    n = len(a)
    res, st = [-1] * n, []
    for k in range(2 * n):
        x = a[k % n]
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        if k < n:
            st.append(k)
    return fmt(res)


def brute_nge_circular(s):
    a = arr_of(s)
    n = len(a)
    return fmt([next((a[(i + d) % n] for d in range(1, n) if a[(i + d) % n] > a[i]), -1) for i in range(n)])


check(sol_nge_circular, brute_nge_circular, lambda: rand_arr(random.randint(1, 10), 1, 6))

add('stk-c-nge-circular', 'Next greater in a circle', T, 'monotonic-stack', 1300, ['stack', 'monotonic stack', 'circular'],
    '<p>The array is circular: after the last element comes the first again. For every element, print the first strictly greater element met when walking forward around the circle, or −1 if there is none.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_nge_circular,
    samples=["3\n1 2 1\n", "5\n1 2 3 4 3\n"],
    edge=["1\n7\n", "3\n5 5 5\n", "4\n4 3 2 1\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 1, 20), n_rand=7,
    large=lambda: rand_arr(LARGE), viz='stk-nge')


def sol_visible(s):
    a = arr_of(s)
    n = len(a)
    res, st = [0] * n, []
    for i in range(n - 1, -1, -1):
        cnt = 0
        while st and st[-1] < a[i]:
            st.pop()
            cnt += 1
        if st:
            cnt += 1
        res[i] = cnt
        st.append(a[i])
    return fmt(res)


def brute_visible(s):
    a = arr_of(s)
    n = len(a)
    out = []
    for i in range(n):
        c, mx = 0, 0
        for j in range(i + 1, n):
            if mx < a[j] and min(a[i], a[j]) > mx:
                c += 1
            mx = max(mx, a[j])
            if a[j] > a[i]:
                break
        out.append(c)
    return fmt(out)


def distinct_arr(n):
    return arr_input(random.sample(range(1, 4 * n + 5), n))


check(sol_visible, brute_visible, lambda: distinct_arr(random.randint(1, 10)))

add('stk-c-visible', 'How many people can you see?', T, 'monotonic-stack', 1800, ['stack', 'monotonic stack'],
    '<p>People stand in a queue, all facing right, with distinct heights. Person i can see person j (j &gt; i) when everyone standing strictly between them is shorter than <b>both</b> of them. For each person, print how many people they can see.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n distinct heights from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_visible,
    samples=["6\n10 6 8 5 11 9\n"],
    edge=["1\n4\n", "4\n1 2 3 4\n", "4\n4 3 2 1\n"],
    rand=lambda: distinct_arr(random.randint(2, 40)), n_rand=7,
    large=lambda: arr_input(random.sample(range(1, 10**9), LARGE)), viz='stk-visible')


# ═══════════════════════════════ nge-variants ═══════════════════════════════

def sol_span(s):
    a = arr_of(s)
    res, st = [], []
    for i, x in enumerate(a):
        while st and a[st[-1]] <= x:
            st.pop()
        res.append(i - st[-1] if st else i + 1)
        st.append(i)
    return fmt(res)


def brute_span(s):
    a = arr_of(s)
    out = []
    for i in range(len(a)):
        k = i
        while k >= 0 and a[k] <= a[i]:
            k -= 1
        out.append(i - k)
    return fmt(out)


check(sol_span, brute_span, lambda: rand_arr(random.randint(1, 10), 1, 6))

add('stk-c-span', 'Stock span', T, 'nge-variants', 1100, ['stack', 'monotonic stack'],
    '<p>The price of a share is given for n days. The <b>span</b> of day i is the number of consecutive days ending at day i (including it) on which the price was at most the price of day i. Print the span of every day.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n prices from 1 to 10<sup>9</sup>.</p>',
    '<p>n integers.</p>',
    sol_span,
    samples=["7\n100 80 60 70 60 75 85\n"],
    edge=["1\n5\n", "4\n5 5 5 5\n", "4\n9 7 5 3\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 1, 20), n_rand=7,
    large=lambda: rand_arr(LARGE), viz='stk-span')


def sol_temps(s):
    a = arr_of(s)
    res, st = [0] * len(a), []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            j = st.pop()
            res[j] = i - j
        st.append(i)
    return fmt(res)


def brute_temps(s):
    a = arr_of(s)
    return fmt([next((j - i for j in range(i + 1, len(a)) if a[j] > a[i]), 0) for i in range(len(a))])


check(sol_temps, brute_temps, lambda: rand_arr(random.randint(1, 10), 1, 6))

add('stk-c-temps', 'Days until warmer', T, 'nge-variants', 1100, ['stack', 'monotonic stack'],
    '<p>Daily temperatures are given. For each day, how many days must you wait for a strictly warmer day? Print 0 if no warmer day ever comes.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n temperatures from −100 to 100.</p>',
    '<p>n integers.</p>',
    sol_temps,
    samples=["8\n23 24 25 21 19 22 26 23\n"],
    edge=["1\n30\n", "3\n30 30 30\n", "4\n-5 -6 -7 -4\n"],
    rand=lambda: rand_arr(random.randint(2, 40), -10, 10), n_rand=7,
    large=lambda: rand_arr(LARGE, -100, 100), viz='stk-nge')


def sol_sum_min(s):
    a = arr_of(s)
    n = len(a)
    left, right = [0] * n, [0] * n
    st = []
    for i in range(n):                 # previous strictly smaller
        while st and a[st[-1]] >= a[i]:
            st.pop()
        left[i] = i - (st[-1] if st else -1)
        st.append(i)
    st = []
    for i in range(n - 1, -1, -1):     # next smaller or equal
        while st and a[st[-1]] > a[i]:
            st.pop()
        right[i] = (st[-1] if st else n) - i
        st.append(i)
    return str(sum(a[i] * left[i] * right[i] for i in range(n)) % MOD)


def brute_sum_min(s):
    a = arr_of(s)
    tot = 0
    for i in range(len(a)):
        m = a[i]
        for j in range(i, len(a)):
            m = min(m, a[j])
            tot += m
    return str(tot % MOD)


check(sol_sum_min, brute_sum_min, lambda: rand_arr(random.randint(1, 10), 1, 5))

add('stk-c-sum-min', 'Sum of subarray minimums', T, 'nge-variants', 1700, ['stack', 'monotonic stack', 'contribution'],
    '<p>Add up the minimum of <b>every</b> contiguous subarray of the array. Print the total modulo 10<sup>9</sup> + 7.</p>'
    '<p>Example: for 3 1 2 4 the minimums are 3, 1, 2, 4, 1, 1, 2, 1, 1, 1, and they add up to 17.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from 1 to 10<sup>9</sup>.</p>',
    '<p>One integer: the sum modulo 10<sup>9</sup> + 7.</p>',
    sol_sum_min,
    samples=["4\n3 1 2 4\n", "5\n11 81 94 43 3\n"],
    edge=["1\n1000000000\n", "4\n2 2 2 2\n", "5\n1 2 3 4 5\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 1, 9), n_rand=7,
    large=lambda: rand_arr(LARGE), viz='stk-sum-min')


def sol_car_fleet(s):
    v = ints(s)
    n, target = v[0], v[1]
    pos, spd = v[2:2 + n], v[2 + n:2 + 2 * n]
    cars = sorted(zip(pos, spd), reverse=True)
    st = []
    for p, sp in cars:
        t = (target - p, sp)             # time as a fraction num/den
        if not st or t[0] * st[-1][1] > st[-1][0] * t[1]:
            st.append(t)
    return str(len(st))


def brute_car_fleet(s):
    from fractions import Fraction
    v = ints(s)
    n, target = v[0], v[1]
    pos, spd = v[2:2 + n], v[2 + n:2 + 2 * n]
    cars = sorted(zip(pos, spd), reverse=True)
    fleets, slowest = 0, Fraction(-1)
    for p, sp in cars:
        t = Fraction(target - p, sp)
        if t > slowest:
            fleets += 1
            slowest = t
    return str(fleets)


def gen_cars(n, target):
    pos = random.sample(range(0, target), n)
    spd = [random.randint(1, 10) for _ in range(n)]
    return f"{n} {target}\n{fmt(pos)}\n{fmt(spd)}\n"


check(sol_car_fleet, brute_car_fleet, lambda: gen_cars(random.randint(1, 8), random.randint(10, 30)))

add('stk-c-car-fleet', 'Car fleets', T, 'nge-variants', 1500, ['stack', 'monotonic stack', 'sorting'],
    '<p>n cars drive along one lane toward a target at position <code>target</code>. Car i starts at <code>pos[i]</code> (all different) with speed <code>speed[i]</code>. A car never passes the car ahead: when it catches up it slows down and they drive on together as one <b>fleet</b>. Cars that meet exactly at the target also count as one fleet. How many fleets arrive?</p>',
    '<p>The first line contains <code>n</code> and <code>target</code> (1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ target ≤ 10<sup>6</sup>). The second line holds the positions (0 ≤ pos[i] &lt; target, distinct), the third the speeds (1 ≤ speed[i] ≤ 10<sup>6</sup>).</p>',
    '<p>One integer.</p>',
    sol_car_fleet,
    samples=["5 12\n10 8 0 5 3\n2 4 1 1 3\n"],
    edge=["1 10\n3\n3\n", "3 100\n0 2 4\n4 2 1\n", "2 10\n0 5\n2 1\n"],
    rand=lambda: gen_cars(random.randint(2, 30), random.randint(40, 200)), n_rand=7,
    large=lambda: (lambda n: f"{n} 1000000\n{fmt(random.sample(range(0, 1000000), n))}\n{fmt([random.randint(1, 10**6) for _ in range(n)])}\n")(LARGE),
    viz='stk-fleet')


# ═══════════════════════════════ histogram ═══════════════════════════════

def largest_rect(h):
    st, best = [], 0
    for i, x in enumerate(h + [0]):
        start = i
        while st and st[-1][1] >= x:
            j, y = st.pop()
            best = max(best, y * (i - j))
            start = j
        st.append((start, x))
    return best


def sol_histogram(s):
    return str(largest_rect(arr_of(s)))


def brute_histogram(s):
    a = arr_of(s)
    best = 0
    for i in range(len(a)):
        m = a[i]
        for j in range(i, len(a)):
            m = min(m, a[j])
            best = max(best, m * (j - i + 1))
    return str(best)


check(sol_histogram, brute_histogram, lambda: rand_arr(random.randint(1, 10), 0, 6))

add('stk-c-histogram', 'Largest rectangle in a histogram', T, 'histogram', 1600, ['stack', 'monotonic stack'],
    '<p>A histogram has n bars of width 1 and the given heights, standing side by side. Find the area of the largest rectangle that fits inside it.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n heights from 0 to 10<sup>9</sup>.</p>',
    '<p>One integer (it may need 64 bits).</p>',
    sol_histogram,
    samples=["6\n2 1 5 6 2 3\n", "2\n2 4\n"],
    edge=["1\n0\n", "1\n1000000000\n", "5\n3 3 3 3 3\n", "5\n1 2 3 4 5\n", "5\n5 4 3 2 1\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 0, 20), n_rand=6,
    large=lambda: rand_arr(LARGE), viz='stk-histogram')


def sol_maximal_rect(s):
    L = s.strip().split('\n')
    r, c = map(int, L[0].split())
    h = [0] * c
    best = 0
    for i in range(r):
        row = L[1 + i]
        for j in range(c):
            h[j] = h[j] + 1 if row[j] == '1' else 0
        best = max(best, largest_rect(h[:]))
    return str(best)


def brute_maximal_rect(s):
    L = s.strip().split('\n')
    r, c = map(int, L[0].split())
    g = L[1:1 + r]
    best = 0
    for a in range(r):
        for b in range(a, r):
            run = 0
            for j in range(c):
                if all(g[k][j] == '1' for k in range(a, b + 1)):
                    run += 1
                    best = max(best, run * (b - a + 1))
                else:
                    run = 0
    return str(best)


def gen_grid(r, c, p=0.7):
    return f"{r} {c}\n" + '\n'.join(''.join('1' if random.random() < p else '0' for _ in range(c)) for _ in range(r)) + '\n'


check(sol_maximal_rect, brute_maximal_rect, lambda: gen_grid(random.randint(1, 5), random.randint(1, 5)))

add('stk-c-maximal-rect', 'Largest block of ones', T, 'histogram', 1800, ['stack', 'monotonic stack', 'matrix'],
    '<p>A grid of 0s and 1s is given. Find the area of the largest rectangle (with sides along the grid) that contains only 1s.</p>',
    '<p>The first line contains <code>r</code> and <code>c</code> (1 ≤ r, c, and r·c ≤ 2·10<sup>5</sup>). Then r lines of c characters, each <code>0</code> or <code>1</code>.</p>',
    '<p>One integer.</p>',
    sol_maximal_rect,
    samples=["4 5\n10100\n10111\n11111\n10010\n"],
    edge=["1 1\n0\n", "1 1\n1\n", "2 3\n111\n111\n", "3 1\n1\n0\n1\n"],
    rand=lambda: gen_grid(random.randint(1, 12), random.randint(1, 12)), n_rand=7,
    large=lambda: gen_grid(300, 300, 0.85), viz='stk-maximal-rect')


def sol_rain(s):
    a = arr_of(s)
    st, water = [], 0
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            bottom = a[st.pop()]
            if not st:
                break
            left = st[-1]
            water += (min(a[left], x) - bottom) * (i - left - 1)
        st.append(i)
    return str(water)


def brute_rain(s):
    a = arr_of(s)
    return str(sum(max(0, min(max(a[:i + 1]), max(a[i:])) - a[i]) for i in range(len(a))))


check(sol_rain, brute_rain, lambda: rand_arr(random.randint(1, 10), 0, 6))

add('stk-c-rain', 'Trapping rain water', T, 'histogram', 1500, ['stack', 'monotonic stack', 'two pointers'],
    '<p>Bars of width 1 and the given heights stand side by side. After rain, water fills every dip that is closed on both sides. How many units of water are trapped?</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n heights from 0 to 10<sup>9</sup>.</p>',
    '<p>One integer (it may need 64 bits).</p>',
    sol_rain,
    samples=["12\n0 1 0 2 1 0 1 3 2 1 2 1\n", "6\n4 2 0 3 2 5\n"],
    edge=["1\n5\n", "3\n5 0 5\n", "4\n1 2 3 4\n", "3\n1000000000 0 1000000000\n"],
    rand=lambda: rand_arr(random.randint(2, 40), 0, 10), n_rand=6,
    large=lambda: rand_arr(LARGE), viz='stk-rain')


def sol_ranges(s):
    a = arr_of(s)
    n = len(a)

    def contrib(less):
        # sum over subarrays of min (less=True) or max (less=False)
        b = a if less else [-x for x in a]
        left, right, st = [0] * n, [0] * n, []
        for i in range(n):
            while st and b[st[-1]] >= b[i]:
                st.pop()
            left[i] = i - (st[-1] if st else -1)
            st.append(i)
        st = []
        for i in range(n - 1, -1, -1):
            while st and b[st[-1]] > b[i]:
                st.pop()
            right[i] = (st[-1] if st else n) - i
            st.append(i)
        return sum(b[i] * left[i] * right[i] for i in range(n))
    return str(-contrib(False) - contrib(True))


def brute_ranges(s):
    a = arr_of(s)
    tot = 0
    for i in range(len(a)):
        lo = hi = a[i]
        for j in range(i, len(a)):
            lo, hi = min(lo, a[j]), max(hi, a[j])
            tot += hi - lo
    return str(tot)


check(sol_ranges, brute_ranges, lambda: rand_arr(random.randint(1, 10), -5, 5))

add('stk-c-ranges', 'Sum of subarray ranges', T, 'histogram', 1800, ['stack', 'monotonic stack', 'contribution'],
    '<p>The <b>range</b> of a subarray is its largest element minus its smallest. Add up the ranges of every contiguous subarray.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 10<sup>5</sup>). The second line holds n integers from −10<sup>6</sup> to 10<sup>6</sup>.</p>',
    '<p>One integer (it needs 64 bits).</p>',
    sol_ranges,
    samples=["3\n1 2 3\n", "3\n1 3 3\n", "5\n4 -2 -3 4 1\n"],
    edge=["1\n7\n", "4\n5 5 5 5\n"],
    rand=lambda: rand_arr(random.randint(2, 40), -100, 100), n_rand=7,
    large=lambda: rand_arr(LARGE, -10**6, 10**6), viz='stk-sum-min')


# ═══════════════════════════════ min-stack ═══════════════════════════════

def sol_min_stack(s):
    L = s.strip().split('\n')
    st, out = [], []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'push':
            x = int(p[1])
            st.append((x, min(x, st[-1][1]) if st else x))
        elif p[0] == 'pop':
            if st:
                st.pop()
            else:
                out.append('EMPTY')
        elif p[0] == 'top':
            out.append(str(st[-1][0]) if st else 'EMPTY')
        else:
            out.append(str(st[-1][1]) if st else 'EMPTY')
    return '\n'.join(out) if out else 'NONE'


def gen_min_stack(q):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"push {random.randint(-50, 50)}")
        elif r < 0.65:
            ops.append('pop')
        elif r < 0.8:
            ops.append('top')
        else:
            ops.append('min')
    return f"{q}\n" + '\n'.join(ops) + '\n'


add('stk-c-min-stack', 'Min stack', T, 'min-stack', 1100, ['stack', 'design'],
    '<p>Build a stack that also reports its smallest value, every operation in O(1):</p>'
    '<ul><li><code>push x</code></li><li><code>pop</code>: remove the top (print <code>EMPTY</code> if the stack is empty)</li>'
    '<li><code>top</code>: print the top</li><li><code>min</code>: print the smallest value on the stack</li></ul>'
    '<p><code>top</code> and <code>min</code> print <code>EMPTY</code> on an empty stack. If nothing is printed at all, print <code>NONE</code>.</p>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations; |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One line per message.</p>',
    sol_min_stack,
    samples=["8\npush 5\npush 3\npush 7\nmin\npop\npop\nmin\ntop\n"],
    edge=["1\nmin\n", "3\npush 2\npush 2\nmin\n", "4\npush 1\npop\npop\ntop\n"],
    rand=lambda: gen_min_stack(random.randint(1, 60)), n_rand=6,
    large=lambda: gen_min_stack(LARGE), viz='stk-min-stack')


def brute_max_stack(s):
    L = s.strip().split('\n')
    st, out = [], []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'push':
            st.append(int(p[1]))
        elif not st:
            out.append('EMPTY')
        elif p[0] == 'top':
            out.append(str(st[-1]))
        elif p[0] == 'peekMax':
            out.append(str(max(st)))
        elif p[0] == 'pop':
            out.append(str(st.pop()))
        else:
            m = max(st)
            k = len(st) - 1 - st[::-1].index(m)
            out.append(str(st.pop(k)))
    return '\n'.join(out)


def gen_max_stack(q, hi=9):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f"push {random.randint(-hi, hi)}")
        else:
            ops.append(random.choice(['pop', 'top', 'peekMax', 'popMax']))
    if all(o.startswith('push') for o in ops):
        ops.append('top')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


def sol_max_stack(s):
    """Lazy deletion by id: the stack and the heap both hold ids; an id is dead once popped from either."""
    import heapq
    L = s.strip().split('\n')
    st, heap, dead, out, uid, size = [], [], set(), [], 0, 0
    for line in L[1:]:
        p = line.split()
        if p[0] == 'push':
            x = int(p[1])
            st.append((x, uid))
            heapq.heappush(heap, (-x, -uid, uid))
            uid += 1
            size += 1
            continue
        if size == 0:
            out.append('EMPTY')
            continue
        while st[-1][1] in dead:
            st.pop()
        while heap[0][2] in dead:
            heapq.heappop(heap)
        if p[0] == 'top':
            out.append(str(st[-1][0]))
        elif p[0] == 'peekMax':
            out.append(str(-heap[0][0]))
        elif p[0] == 'pop':
            x, u = st.pop()
            dead.add(u)
            out.append(str(x))
            size -= 1
        else:
            nx, _, u = heapq.heappop(heap)
            dead.add(u)
            out.append(str(-nx))
            size -= 1
    return '\n'.join(out)


check(sol_max_stack, brute_max_stack, lambda: gen_max_stack(random.randint(1, 25)))

add('stk-c-max-stack', 'Max stack with popMax', T, 'min-stack', 1900, ['stack', 'heap', 'design', 'lazy deletion'],
    '<p>Build a stack that supports:</p>'
    '<ul><li><code>push x</code></li><li><code>pop</code>: remove and print the top</li><li><code>top</code>: print the top</li>'
    '<li><code>peekMax</code>: print the largest value</li>'
    '<li><code>popMax</code>: remove and print the largest value; if it appears several times, remove the one <b>nearest the top</b></li></ul>'
    '<p>Every operation except <code>push</code> prints <code>EMPTY</code> on an empty stack. Aim for O(log n) per operation.</p>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q operations; |x| ≤ 10<sup>9</sup>. At least one operation prints.</p>',
    '<p>One line per printed value.</p>',
    sol_max_stack,
    samples=["9\npush 5\npush 1\npush 5\ntop\npopMax\ntop\npeekMax\npop\ntop\n"],
    edge=["1\npopMax\n", "4\npush 3\npush 3\npopMax\ntop\n"],
    rand=lambda: gen_max_stack(random.randint(5, 60)), n_rand=7,
    large=lambda: gen_max_stack(LARGE, 10**9), viz='stk-min-stack')


def sol_freq_stack(s):
    L = s.strip().split('\n')
    freq, groups, out, top = {}, {}, [], 0
    for line in L[1:]:
        p = line.split()
        if p[0] == 'push':
            x = int(p[1])
            f = freq.get(x, 0) + 1
            freq[x] = f
            groups.setdefault(f, []).append(x)
            top = max(top, f)
        else:
            if top == 0:
                out.append('EMPTY')
                continue
            x = groups[top].pop()
            freq[x] -= 1
            if not groups[top]:
                top -= 1
            out.append(str(x))
    return '\n'.join(out)


def brute_freq_stack(s):
    L = s.strip().split('\n')
    st, out = [], []
    for line in L[1:]:
        p = line.split()
        if p[0] == 'push':
            st.append(int(p[1]))
        elif not st:
            out.append('EMPTY')
        else:
            from collections import Counter
            c = Counter(st)
            m = max(c.values())
            k = max(i for i, v in enumerate(st) if c[v] == m)
            out.append(str(st.pop(k)))
    return '\n'.join(out)


def gen_freq(q, hi=4):
    ops = [f"push {random.randint(1, hi)}" if random.random() < 0.6 else 'pop' for _ in range(q)]
    if 'pop' not in ops:
        ops.append('pop')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


check(sol_freq_stack, brute_freq_stack, lambda: gen_freq(random.randint(1, 25)))

add('stk-c-freq-stack', 'Most frequent first', T, 'min-stack', 1800, ['stack', 'hash map', 'design'],
    '<p>Build a stack where <code>pop</code> removes the <b>most frequent</b> value currently on it. If several values tie for most frequent, remove the one pushed most recently (nearest the top). Print every popped value, or <code>EMPTY</code> when the stack is empty.</p>',
    '<p>The first line contains <code>q</code> (1 ≤ q ≤ 2·10<sup>5</sup>), then q lines: <code>push x</code> (1 ≤ x ≤ 10<sup>9</sup>) or <code>pop</code>. At least one <code>pop</code>.</p>',
    '<p>One line per <code>pop</code>.</p>',
    sol_freq_stack,
    samples=["10\npush 5\npush 7\npush 5\npush 7\npush 4\npush 5\npop\npop\npop\npop\n"],
    edge=["1\npop\n", "3\npush 1\npush 2\npop\n"],
    rand=lambda: gen_freq(random.randint(5, 60)), n_rand=7,
    large=lambda: gen_freq(LARGE, 1000), viz='stk-freq-stack')


# ═══════════════════════════════ stack-simulations ═══════════════════════════════

def sol_remove_k(s):
    L = s.split()
    num, k = L[0], int(L[1])
    st = []
    for c in num:
        while k and st and st[-1] > c:
            st.pop()
            k -= 1
        st.append(c)
    if k:
        st = st[:-k]
    out = ''.join(st).lstrip('0')
    return out or '0'


def brute_remove_k(s):
    from itertools import combinations
    L = s.split()
    num, k = L[0], int(L[1])
    best = None
    for keep in combinations(range(len(num)), len(num) - k):
        v = int(''.join(num[i] for i in keep) or '0')
        best = v if best is None else min(best, v)
    return str(best)


def gen_remove_k(n):
    num = str(random.randint(1, 9)) + ''.join(random.choice('0123456789') for _ in range(n - 1))
    return f"{num} {random.randint(0, n)}\n"


check(sol_remove_k, brute_remove_k, lambda: gen_remove_k(random.randint(1, 8)))

add('stk-c-remove-k', 'Remove k digits', T, 'stack-simulations', 1500, ['stack', 'monotonic stack', 'greedy'],
    '<p>A number is given as a string of digits with no leading zeros. Remove exactly <code>k</code> digits so that the number that is left is as small as possible. Print it without leading zeros (print <code>0</code> if nothing or only zeros are left).</p>',
    '<p>One line: the number (1 to 2·10<sup>5</sup> digits) and <code>k</code> (0 ≤ k ≤ number of digits).</p>',
    '<p>The smallest number.</p>',
    sol_remove_k,
    samples=["1432219 3\n", "10200 1\n", "10 2\n"],
    edge=["9 0\n", "9 1\n", "112 1\n", "123456 3\n", "654321 3\n"],
    rand=lambda: gen_remove_k(random.randint(2, 40)), n_rand=6,
    large=lambda: (lambda n: str(random.randint(1, 9)) + ''.join(random.choice('0123456789') for _ in range(n - 1)) + f" {n // 2}\n")(LARGE),
    viz='stk-remove-k')


def sol_asteroids(s):
    st = []
    for x in arr_of(s):
        alive = True
        while alive and x < 0 and st and st[-1] > 0:
            if st[-1] < -x:
                st.pop()
            elif st[-1] == -x:
                st.pop()
                alive = False
            else:
                alive = False
        if alive:
            st.append(x)
    return fmt(st) if st else 'EMPTY'


def brute_asteroids(s):
    a = arr_of(s)
    changed = True
    while changed:
        changed = False
        for i in range(len(a) - 1):
            if a[i] > 0 and a[i + 1] < 0:
                x, y = a[i], -a[i + 1]
                a = a[:i] + ([a[i]] if x > y else [a[i + 1]] if y > x else []) + a[i + 2:]
                changed = True
                break
    return fmt(a) if a else 'EMPTY'


def gen_ast(n, m=6):
    return arr_input([random.choice([-1, 1]) * random.randint(1, m) for _ in range(n)])


check(sol_asteroids, brute_asteroids, lambda: gen_ast(random.randint(1, 9)))

add('stk-c-asteroids', 'Asteroid collisions', T, 'stack-simulations', 1300, ['stack', 'simulation'],
    '<p>Asteroids fly in a row. The absolute value is the size; a positive value moves right, a negative value moves left, all at the same speed. When two meet, the smaller one explodes; equal sizes both explode. Two moving the same way never meet. Print the asteroids left at the end, in order, or <code>EMPTY</code>.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n non-zero integers from −10<sup>9</sup> to 10<sup>9</sup>.</p>',
    '<p>The surviving asteroids.</p>',
    sol_asteroids,
    samples=["3\n5 10 -5\n", "2\n8 -8\n", "4\n-2 -1 1 2\n", "4\n10 2 -5 -12\n"],
    edge=["1\n-3\n", "3\n1 1 -1\n", "3\n1 -2 3\n"],
    rand=lambda: gen_ast(random.randint(2, 40), 9), n_rand=7,
    large=lambda: gen_ast(LARGE, 10**9), viz='stk-asteroids')


def sol_decode(s):
    x = s.strip()
    cnt, strs, cur, k = [], [], [], 0
    for c in x:
        if c.isdigit():
            k = k * 10 + int(c)
        elif c == '[':
            cnt.append(k)
            strs.append(cur)
            cur, k = [], 0
        elif c == ']':
            rep = ''.join(cur) * cnt.pop()
            cur = strs.pop()
            cur.append(rep)
        else:
            cur.append(c)
    return ''.join(cur)


def gen_enc(depth, budget):
    parts = []
    for _ in range(random.randint(1, 3)):
        if depth > 0 and random.random() < 0.5:
            parts.append(f"{random.randint(1, 4)}[{gen_enc(depth - 1, budget)}]")
        else:
            parts.append(''.join(random.choice('abc') for _ in range(random.randint(1, 3))))
    return ''.join(parts)


def brute_decode(s):
    import re
    x = s.strip()
    while '[' in x:
        x = re.sub(r'(\d+)\[([a-z]*)\]', lambda m: m.group(2) * int(m.group(1)), x)
    return x


check(sol_decode, brute_decode, lambda: gen_enc(3, 0) + '\n')

add('stk-c-decode', 'Decode a string', T, 'stack-simulations', 1400, ['stack', 'strings', 'nesting'],
    '<p>An encoded string uses the rule <code>k[text]</code>, meaning <code>text</code> written k times. Codes can be nested. Decode it.</p>'
    '<p>Example: <code>3[a2[c]]</code> → <code>accaccacc</code>.</p>',
    '<p>One line: a valid encoding of lowercase letters, digits and square brackets (1 to 10<sup>4</sup> characters; every k is 1 to 300). The decoded string has at most 2·10<sup>5</sup> characters.</p>',
    '<p>The decoded string.</p>',
    sol_decode,
    samples=["3[a]2[bc]\n", "3[a2[c]]\n", "2[abc]3[cd]ef\n"],
    edge=["a\n", "10[z]\n", "1[1[1[x]]]\n"],
    rand=lambda: gen_enc(3, 0) + '\n', n_rand=7,
    large=lambda: '2[' * 9 + '100[ab]' + ']' * 9 + '\n', viz='stk-decode')


def sol_path(s):
    st = []
    for part in s.strip().split('/'):
        if part == '..':
            if st:
                st.pop()
        elif part and part != '.':
            st.append(part)
    return '/' + '/'.join(st)


def gen_path(n):
    parts = [random.choice(['a', 'bin', 'usr', '.', '..', '', 'x.y', '...']) for _ in range(n)]
    return '/' + '/'.join(parts) + random.choice(['', '/']) + '\n'


add('stk-c-path', 'Simplify a file path', T, 'stack-simulations', 1200, ['stack', 'strings'],
    '<p>Simplify an absolute Unix-style path. <code>.</code> means the current folder, <code>..</code> means the parent folder (the root\'s parent is the root), and several slashes in a row count as one. Any other name, such as <code>...</code>, is a folder name. The answer starts with one slash, has single slashes between names and no slash at the end (except the root <code>/</code> itself).</p>',
    '<p>One line: the path, starting with <code>/</code>, 1 to 2·10<sup>5</sup> characters of letters, digits, <code>.</code>, <code>_</code> and <code>/</code>.</p>',
    '<p>The simplified path.</p>',
    sol_path,
    samples=["/home/\n", "/../\n", "/home//foo/\n", "/a/./b/../../c/\n"],
    edge=["/\n", "/...\n", "/a/b/c/../../..\n"],
    rand=lambda: gen_path(random.randint(1, 20)), n_rand=7,
    large=lambda: '/' + '/'.join(random.choice(['ab', '..', '.', 'cd']) for _ in range(20000)) + '\n', viz='stk-ops')


def sol_adjacent(s):
    L = s.split()
    x, k = L[0], int(L[1])
    st = []   # [char, run length]
    for c in x:
        if st and st[-1][0] == c:
            st[-1][1] += 1
            if st[-1][1] == k:
                st.pop()
        else:
            st.append([c, 1])
    out = ''.join(c * n for c, n in st)
    return out or 'EMPTY'


def brute_adjacent(s):
    L = s.split()
    x, k = L[0], int(L[1])
    changed = True
    while changed:
        changed = False
        for i in range(len(x) - k + 1):
            if len(set(x[i:i + k])) == 1:
                x = x[:i] + x[i + k:]
                changed = True
                break
    return x or 'EMPTY'


def gen_adj(n):
    return ''.join(random.choice('ab') for _ in range(n)) + f" {random.randint(2, 3)}\n"


check(sol_adjacent, brute_adjacent, lambda: gen_adj(random.randint(1, 12)))

add('stk-c-adjacent', 'Remove k equal neighbours', T, 'stack-simulations', 1200, ['stack', 'strings'],
    '<p>Repeatedly find <code>k</code> equal letters standing next to each other and delete them, until no such group is left. The result does not depend on the order of deletions. Print it, or <code>EMPTY</code>.</p>',
    '<p>One line: the string (1 to 2·10<sup>5</sup> lowercase letters) and <code>k</code> (2 ≤ k ≤ 10<sup>4</sup>).</p>',
    '<p>The final string.</p>',
    sol_adjacent,
    samples=["abbaca 2\n", "deeedbbcccbdaa 3\n"],
    edge=["a 2\n", "aaaa 2\n", "aabb 3\n"],
    rand=lambda: gen_adj(random.randint(2, 40)), n_rand=7,
    large=lambda: ''.join(random.choice('ab') for _ in range(LARGE)) + ' 2\n', viz='stk-adjacent')


def sol_smallest_subseq(s):
    x = s.strip()
    last = {c: i for i, c in enumerate(x)}
    st, used = [], set()
    for i, c in enumerate(x):
        if c in used:
            continue
        while st and st[-1] > c and last[st[-1]] > i:
            used.discard(st.pop())
        st.append(c)
        used.add(c)
    return ''.join(st)


def brute_smallest_subseq(s):
    from itertools import combinations
    x = s.strip()
    d = len(set(x))
    best = None
    for idx in combinations(range(len(x)), d):
        t = ''.join(x[i] for i in idx)
        if len(set(t)) == d and (best is None or t < best):
            best = t
    return best


check(sol_smallest_subseq, brute_smallest_subseq, lambda: ''.join(random.choice('abcd') for _ in range(random.randint(1, 9))) + '\n', 200)

add('stk-c-smallest-subseq', 'Smallest word with every letter once', T, 'stack-simulations', 1800, ['stack', 'monotonic stack', 'greedy'],
    '<p>Pick a subsequence of the string that contains every distinct letter of it <b>exactly once</b>. Among all such subsequences, print the alphabetically smallest.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>The smallest subsequence.</p>',
    sol_smallest_subseq,
    samples=["bcabc\n", "cbacdcbc\n"],
    edge=["a\n", "zyx\n", "aaaa\n", "abacb\n"],
    rand=lambda: ''.join(random.choice('abcdef') for _ in range(random.randint(2, 40))) + '\n', n_rand=7,
    large=lambda: ''.join(random.choice('abcdefghijklmnopqrstuvwxyz') for _ in range(LARGE)) + '\n', viz='stk-remove-k')


def sol_132(s):
    a = arr_of(s)
    st, third = [], float('-inf')
    for x in reversed(a):
        if x < third:
            return 'YES'
        while st and st[-1] < x:
            third = st.pop()
        st.append(x)
    return 'NO'


def brute_132(s):
    a = arr_of(s)
    n = len(a)
    mn = a[0]
    for j in range(1, n):
        for k in range(j + 1, n):
            if mn < a[k] < a[j]:
                return 'YES'
        mn = min(mn, a[j])
    return 'NO'


check(sol_132, brute_132, lambda: rand_arr(random.randint(1, 8), 1, 6))

add('stk-c-132', 'The 1-3-2 pattern', T, 'stack-simulations', 1800, ['stack', 'monotonic stack'],
    '<p>Are there indices i &lt; j &lt; k with <code>a[i] &lt; a[k] &lt; a[j]</code> (a small value, then a big one, then a middle one)? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers from −10<sup>9</sup> to 10<sup>9</sup>.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    sol_132,
    samples=["4\n1 2 3 4\n", "4\n3 1 4 2\n", "4\n-1 3 2 0\n"],
    edge=["1\n5\n", "3\n1 3 2\n", "3\n2 3 1\n", "5\n5 5 5 5 5\n"],
    rand=lambda: rand_arr(random.randint(3, 30), 1, 30), n_rand=7,
    large=lambda: arr_input(list(range(1, LARGE + 1))), viz='stk-132')


def sol_exclusive(s):
    L = s.strip().split('\n')
    n, m = map(int, L[0].split())
    res = [0] * n
    st, prev = [], 0
    for line in L[1:1 + m]:
        fid, kind, t = line.split()
        fid, t = int(fid), int(t)
        if kind == 'start':
            if st:
                res[st[-1]] += t - prev
            st.append(fid)
            prev = t
        else:
            res[st.pop()] += t - prev + 1
            prev = t + 1
    return fmt(res)


def gen_logs(n, m):
    """A valid single-thread trace: calls nest, times strictly increase."""
    logs, st, t = [], [], 0
    opened = 0
    while opened < m or st:
        if opened < m and (not st or random.random() < 0.5):
            f = random.randrange(n)
            st.append(f)
            logs.append(f"{f} start {t}")
            opened += 1
        else:
            logs.append(f"{st.pop()} end {t}")
        t += random.randint(1, 3)
    return f"{n} {len(logs)}\n" + '\n'.join(logs) + '\n'


def brute_exclusive(s):
    L = s.strip().split('\n')
    n, m = map(int, L[0].split())
    ev = [(l.split()[0], l.split()[1], int(l.split()[2])) for l in L[1:1 + m]]
    end = max(e[2] for e in ev)
    res = [0] * n
    st, k = [], 0
    for tick in range(end + 1):
        # events at the start of this tick: starts happen before the tick runs
        while k < len(ev) and ev[k][2] == tick and ev[k][1] == 'start':
            st.append(int(ev[k][0])); k += 1
        if st:
            res[st[-1]] += 1
        while k < len(ev) and ev[k][2] == tick and ev[k][1] == 'end':
            st.pop(); k += 1
    return fmt(res)


check(sol_exclusive, brute_exclusive, lambda: gen_logs(random.randint(1, 4), random.randint(1, 6)))

add('stk-c-exclusive-time', 'Exclusive time of functions', T, 'stack-simulations', 1500, ['stack', 'simulation'],
    '<p>A single-threaded program ran functions 0 … n−1. Each log line is <code>id start t</code> or <code>id end t</code>: a start happens at the <b>beginning</b> of time unit t, an end at the <b>end</b> of time unit t. Calls nest like a call stack. A function\'s <b>exclusive time</b> is the number of time units it was the one running (not counting the time of functions it called). Print the exclusive time of every function.</p>',
    '<p>The first line contains <code>n</code> and <code>m</code> (1 ≤ n ≤ 100, 2 ≤ m ≤ 2·10<sup>5</sup>), then m log lines in time order. The logs are valid.</p>',
    '<p>n integers.</p>',
    sol_exclusive,
    samples=["2 4\n0 start 0\n1 start 2\n1 end 5\n0 end 6\n", "1 6\n0 start 0\n0 start 2\n0 end 5\n0 start 6\n0 end 6\n0 end 7\n"],
    edge=["1 2\n0 start 0\n0 end 0\n", "3 2\n2 start 4\n2 end 9\n"],
    rand=lambda: gen_logs(random.randint(1, 6), random.randint(1, 15)), n_rand=7,
    large=lambda: gen_logs(100, 20000), viz='stk-exclusive')
