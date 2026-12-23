import sys
from bisect import bisect_left

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    vals = sorted(set(a))
    pos = {x: i for i, x in enumerate(vals)}
    m = len(vals)
    lc, rc, cnt = [0], [0], [0]                 # node 0 is the empty tree

    def insert(prev, x):                        # a copy of prev with value x added
        path, lo, hi, node = [], 0, m - 1, prev
        while lo < hi:
            mid = (lo + hi) // 2
            left = x <= mid
            path.append((node, left))
            if left:
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        lc.append(0); rc.append(0); cnt.append(cnt[node] + 1)
        child = len(cnt) - 1
        for node, left in reversed(path):
            lc.append(child if left else lc[node])
            rc.append(rc[node] if left else child)
            cnt.append(cnt[node] + 1)
            child = len(cnt) - 1
        return child

    root = [0]
    for x in a:
        root.append(insert(root[-1], pos[x]))
    out, idx, last = [], 2 + n, 0
    for _ in range(q):
        l = int(data[idx]) ^ last
        r = int(data[idx + 1]) ^ last
        x = bisect_left(vals, int(data[idx + 2]) ^ last)   # count positions < x
        idx += 3
        A, Bn, lo, hi, res = root[l - 1], root[r], 0, m - 1, 0
        while lo < hi:
            mid = (lo + hi) // 2
            if x <= mid:
                A, Bn, hi = lc[A], lc[Bn], mid
            else:                               # the whole left half is below x
                res += cnt[lc[Bn]] - cnt[lc[A]]
                A, Bn, lo = rc[A], rc[Bn], mid + 1
        if lo < x:
            res += cnt[Bn] - cnt[A]
        last = res
        out.append(res)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
