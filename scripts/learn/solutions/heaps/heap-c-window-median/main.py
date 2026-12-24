import heapq
import sys
from collections import defaultdict


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    lo, hi = [], []                               # lo: the smaller half, negated
    dead = defaultdict(int)                       # deletions not yet carried out
    size = [0, 0]                                 # live sizes of lo and hi

    def prune(h, sign):
        while h and dead[sign * h[0]]:
            dead[sign * h[0]] -= 1
            heapq.heappop(h)

    def add(x):
        if not lo or x <= -lo[0]:
            heapq.heappush(lo, -x)
            size[0] += 1
        else:
            heapq.heappush(hi, x)
            size[1] += 1

    def remove(x):
        dead[x] += 1
        if lo and x <= -lo[0]:
            size[0] -= 1
            if x == -lo[0]:
                prune(lo, -1)
        else:
            size[1] -= 1
            if hi and x == hi[0]:
                prune(hi, 1)

    def balance():
        while size[0] > size[1] + 1:
            heapq.heappush(hi, -heapq.heappop(lo))
            size[0] -= 1
            size[1] += 1
            prune(lo, -1)
        while size[0] < size[1]:
            heapq.heappush(lo, -heapq.heappop(hi))
            size[1] -= 1
            size[0] += 1
            prune(hi, 1)

    for i in range(k):
        add(a[i])
        balance()
    out = [-lo[0]]
    for i in range(k, n):
        add(a[i])
        remove(a[i - k])
        balance()
        out.append(-lo[0])
    print(' '.join(map(str, out)))


main()
