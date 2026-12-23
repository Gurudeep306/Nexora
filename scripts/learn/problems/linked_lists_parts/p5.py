# Linked lists judged problems, part 5 (exec'd by ../linked_lists.py)
# Pages: extra-pointers (copy with random pointers).
import random as _q5_r

_Q5_T = 'linked-lists'


def _q5_sol_copy_random(s):
    it = iter(s.split())
    n = int(next(it))
    vals = [int(next(it)) for _ in range(n)]
    rnd = [int(next(it)) for _ in range(n)]
    q = int(next(it))
    copy = vals[:]
    for _ in range(q):
        i, v = int(next(it)), int(next(it))
        copy[i] = v
    rv = ['null' if r < 0 else str(copy[r]) for r in rnd]
    return ' '.join(map(str, vals)) + '\n' + ' '.join(map(str, copy)) + '\n' + ' '.join(rv)


def _q5_gen(n, q, lo=-10**9, hi=10**9):
    vals = [_q5_r.randint(lo, hi) for _ in range(n)]
    rnd = [_q5_r.randint(-1, n - 1) for _ in range(n)]
    ups = [(_q5_r.randint(0, n - 1), _q5_r.randint(lo, hi)) for _ in range(q)]
    return f"{n}\n{' '.join(map(str, vals))}\n{' '.join(map(str, rnd))}\n{q}\n" + ''.join(f"{i} {v}\n" for i, v in ups)


add('ll-c-copy-random', 'Copy a list with random pointers', _Q5_T, 'extra-pointers', 1500,
    ['linked lists', 'random pointer', 'deep copy', 'hash map'],
    '<p>A list has <code>n</code> nodes. Node <code>i</code> (0-based) holds a value and two pointers: <code>next</code> to node <code>i + 1</code> (the last node\'s next is null) and <code>random</code>, which points at any node of the list or at null.</p>'
    '<p>Build the list from the input, then make a <b>deep copy</b>: new nodes only, where every copied <code>next</code> and <code>random</code> points at a copied node. Then apply <code>q</code> edits <b>to the copy only</b>: edit <code>i v</code> sets the value of the copy\'s node <code>i</code> to <code>v</code>.</p>'
    '<p>Print three lines: the original list\'s values, the copy\'s values, and for each copied node the value of the node its <code>random</code> points at (or <code>null</code>). If your copy shares any node with the original, the edits will leak into the first line and the answer will be wrong.</p>',
    '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds the n values (|value| ≤ 10<sup>9</sup>). The third line holds n random indices r<sub>i</sub> (−1 ≤ r<sub>i</sub> &lt; n; −1 means null). The next line contains <code>q</code> (0 ≤ q ≤ 2·10<sup>5</sup>), then q lines <code>i v</code> (0 ≤ i &lt; n, |v| ≤ 10<sup>9</sup>).</p>',
    '<p>Three lines: the original values, the copy\'s values after the edits, and the value each copied random points at (<code>null</code> for none), separated by spaces.</p>',
    _q5_sol_copy_random,
    ["5\n7 13 11 10 1\n-1 0 4 2 0\n2\n1 99\n4 -5\n", "3\n1 2 3\n1 1 -1\n0\n"],
    ["1\n5\n0\n1\n0 6\n", "1\n5\n-1\n0\n", "4\n1 1 1 1\n3 2 1 0\n4\n0 2\n1 3\n2 4\n3 5\n", "2\n-1000000000 1000000000\n1 0\n1\n1 0\n"],
    lambda: _q5_gen(_q5_r.randint(2, 40), _q5_r.randint(0, 20)), n_rand=6,
    large=lambda: _q5_gen(8000, 8000, -10**6, 10**6), viz='ll-copy-random')
