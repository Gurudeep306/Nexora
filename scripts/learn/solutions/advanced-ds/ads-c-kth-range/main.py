import sys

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
        while lo < hi:                          # walk down, remembering the turns
            mid = (lo + hi) // 2
            left = x <= mid
            path.append((node, left))
            if left:
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        lc.append(0); rc.append(0); cnt.append(cnt[node] + 1)
        child = len(cnt) - 1
        for node, left in reversed(path):       # new nodes from the leaf back up
            lc.append(child if left else lc[node])
            rc.append(rc[node] if left else child)
            cnt.append(cnt[node] + 1)
            child = len(cnt) - 1
        return child

    root = [0]
    for x in a:
        root.append(insert(root[-1], pos[x]))
    out, idx = [], 2 + n
    for _ in range(q):
        l, r, k = int(data[idx]), int(data[idx + 1]), int(data[idx + 2])
        idx += 3
        A, Bn, lo, hi = root[l - 1], root[r], 0, m - 1
        while lo < hi:                          # walk both versions together
            mid = (lo + hi) // 2
            left = cnt[lc[Bn]] - cnt[lc[A]]
            if k <= left:
                A, Bn, hi = lc[A], lc[Bn], mid
            else:
                k -= left
                A, Bn, lo = rc[A], rc[Bn], mid + 1
        out.append(vals[lo])
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
