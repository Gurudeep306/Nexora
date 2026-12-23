import sys
from collections import Counter


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    cnt = Counter(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2]))
    p = sorted(cnt)
    if len(p) <= 2 or all(orient(p[0], p[-1], q) == 0 for q in p):
        print(n)                                  # all on one line: every post touches the fence
        return
    on = set()
    for seq in (p, p[::-1]):                      # lower chain, then upper chain
        h = []
        for q in seq:
            while len(h) >= 2 and orient(h[-2], h[-1], q) < 0:   # pop only on a right turn
                h.pop()
            h.append(q)
        on.update(h)
    print(sum(cnt[q] for q in on))


main()
