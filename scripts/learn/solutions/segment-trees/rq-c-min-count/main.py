import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    size = 1
    while size < n:
        size *= 2
    INF = float('inf')
    mn = [INF] * (2 * size)                       # minimum of each node's range
    ct = [0] * (2 * size)                         # how many times it occurs there
    for i in range(n):
        mn[size + i] = int(data[2 + i]); ct[size + i] = 1

    def pull(v):
        x, y = mn[2 * v], mn[2 * v + 1]
        if x < y: mn[v], ct[v] = x, ct[2 * v]
        elif y < x: mn[v], ct[v] = y, ct[2 * v + 1]
        else: mn[v], ct[v] = x, ct[2 * v] + ct[2 * v + 1]

    for v in range(size - 1, 0, -1):
        pull(v)
    out = []
    pos = 2 + n
    for _ in range(q):
        k, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            i = size + u - 1
            mn[i] = v
            i //= 2
            while i:
                pull(i)
                i //= 2
        else:
            best, c = INF, 0
            lo, hi = size + u - 1, size + v       # half-open [lo, hi), bottom-up
            while lo < hi:
                if lo & 1:
                    if mn[lo] < best: best, c = mn[lo], ct[lo]
                    elif mn[lo] == best: c += ct[lo]
                    lo += 1
                if hi & 1:
                    hi -= 1
                    if mn[hi] < best: best, c = mn[hi], ct[hi]
                    elif mn[hi] == best: c += ct[hi]
                lo //= 2; hi //= 2
            out.append(f'{best} {c}')
    print('\n'.join(out))


main()
