import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = data[2:2 + n]
    lc, rc, cnt = [0], [0], [0]                 # node 0 is the empty tree

    def add(prev, i, d):                        # a copy of prev with d added at position i
        path, lo, hi, node = [], 0, n - 1, prev
        while lo < hi:
            mid = (lo + hi) // 2
            left = i <= mid
            path.append((node, left))
            if left:
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        lc.append(0); rc.append(0); cnt.append(cnt[node] + d)
        child = len(cnt) - 1
        for node, left in reversed(path):
            lc.append(child if left else lc[node])
            rc.append(rc[node] if left else child)
            cnt.append(cnt[node] + d)
            child = len(cnt) - 1
        return child

    # version r marks, for each value in a[0..r-1], only its last position
    root, last_pos = [0], {}
    for i, x in enumerate(a):
        r = root[-1]
        if x in last_pos:
            r = add(r, last_pos[x], -1)
        root.append(add(r, i, 1))
        last_pos[x] = i
    out, idx, last = [], 2 + n, 0
    for _ in range(q):
        l = (int(data[idx]) ^ last) - 1
        r = int(data[idx + 1]) ^ last
        idx += 2
        node, lo, hi, res = root[r], 0, n - 1, 0
        while lo < hi:                          # marks at positions >= l
            mid = (lo + hi) // 2
            if l <= mid:
                res += cnt[rc[node]]
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        res += cnt[node]                        # the leaf at position l
        last = res
        out.append(res)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
