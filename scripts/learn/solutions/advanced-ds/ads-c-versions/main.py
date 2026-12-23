import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    lc, rc, sm = [0], [0], [0]

    def make(lo, hi):                           # recursion depth is only log2 n
        if lo == hi:
            lc.append(0); rc.append(0); sm.append(a[lo])
            return len(sm) - 1
        mid = (lo + hi) // 2
        L, R = make(lo, mid), make(mid + 1, hi)
        lc.append(L); rc.append(R); sm.append(sm[L] + sm[R])
        return len(sm) - 1

    def update(node, i, x):                     # copy the path to leaf i, share the rest
        lo, hi, path = 0, n - 1, []
        while lo < hi:
            mid = (lo + hi) // 2
            left = i <= mid
            path.append((node, left))
            if left:
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        lc.append(0); rc.append(0); sm.append(x)
        child = len(sm) - 1
        for node, left in reversed(path):
            L, R = (child, rc[node]) if left else (lc[node], child)
            lc.append(L); rc.append(R); sm.append(sm[L] + sm[R])
            child = len(sm) - 1
        return child

    def query(node, l, r):
        s, stack = 0, [(node, 0, n - 1)]
        while stack:
            node, lo, hi = stack.pop()
            if r < lo or hi < l:
                continue
            if l <= lo and hi <= r:
                s += sm[node]
                continue
            mid = (lo + hi) // 2
            stack.append((lc[node], lo, mid))
            stack.append((rc[node], mid + 1, hi))
        return s

    roots = [make(0, n - 1)]
    out, idx = [], 2 + n
    for _ in range(q):
        t, v, b, c = (int(x) for x in data[idx:idx + 4])
        idx += 4
        if t == 1:
            roots.append(update(roots[v], b - 1, c))
        else:
            out.append(query(roots[v], b - 1, c - 1))
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
